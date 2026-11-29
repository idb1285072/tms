import { describe, expect, it, vi } from 'vitest';
import { MemoryStorageAdapter } from '../src/storage/storageAdapter';
import { syncContentPacks } from '../src/sync/packSyncService';
import type { ContentPack, Manifest } from '../src/types/content';

const SAMPLE_MANIFEST: Manifest = {
  version: 1,
  packs: [
    {
      id: 'ict-ch01-html',
      path: 'packs/ict/chapter-01-html-basics.json',
      subject: 'ict',
      chapter: 1,
      title: 'HTML Basics',
      version: '1.0.0',
      sha256: 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
      size_bytes: 512,
    },
    {
      id: 'grammar-tenses',
      path: 'packs/grammar/tense-drills.json',
      subject: 'grammar',
      chapter: 1,
      title: 'Tense Drills',
      version: '1.0.0',
      sha256: 'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb',
      size_bytes: 512,
    },
  ],
};

const SAMPLE_PACKS: Record<string, ContentPack> = {
  'packs/ict/chapter-01-html-basics.json': {
    id: 'ict-ch01-html',
    subject: 'ict',
    chapter: 1,
    title: 'HTML Basics',
    version: '1.0.0',
    questions: [
      {
        id: 'q1',
        type: 'code',
        prompt: 'Write a table tag',
        answer: '<table>',
        hints: [],
        tags: ['html'],
      },
    ],
  },
  'packs/grammar/tense-drills.json': {
    id: 'grammar-tenses',
    subject: 'grammar',
    chapter: 1,
    title: 'Tense Drills',
    version: '1.0.0',
    questions: [
      {
        id: 'q2',
        type: 'fill',
        prompt: 'She ___ to school.',
        answer: 'goes',
        hints: [],
        tags: ['tense'],
      },
    ],
  },
};

describe('packSyncService', () => {
  it('downloads missing packs and skips unchanged packs on subsequent syncs', async () => {
    const storage = new MemoryStorageAdapter();
    const fetcher = vi.fn((path: string): Promise<unknown> => {
      if (path === 'manifest.json') return Promise.resolve(SAMPLE_MANIFEST);
      return Promise.resolve(SAMPLE_PACKS[path]);
    });

    const first = await syncContentPacks('dev-1', storage, fetcher);
    expect(first).toEqual({ totalInManifest: 2, downloadedCount: 2, skippedCount: 0 });
    expect(await storage.getAllPacks()).toHaveLength(2);

    // Second sync with identical checksums should skip both packs
    fetcher.mockClear();
    const second = await syncContentPacks('dev-1', storage, fetcher);
    expect(second).toEqual({ totalInManifest: 2, downloadedCount: 0, skippedCount: 2 });
    expect(fetcher).toHaveBeenCalledTimes(1); // only manifest.json fetched
  });

  it('re-downloads only the pack whose sha256 changed', async () => {
    const storage = new MemoryStorageAdapter();
    let manifest = SAMPLE_MANIFEST;

    const fetcher = vi.fn((path: string): Promise<unknown> => {
      if (path === 'manifest.json') return Promise.resolve(manifest);
      return Promise.resolve(SAMPLE_PACKS[path]);
    });

    await syncContentPacks('dev-1', storage, fetcher);

    const [firstPack, secondPack] = SAMPLE_MANIFEST.packs;
    if (!firstPack || !secondPack) {
      throw new Error('Expected two sample packs');
    }

    manifest = {
      ...SAMPLE_MANIFEST,
      packs: [
        { ...firstPack, version: '1.0.1', sha256: 'cccccccccccccccccccccccccccccccc' },
        secondPack,
      ],
    };

    fetcher.mockClear();
    const update = await syncContentPacks('dev-1', storage, fetcher);
    expect(update).toEqual({ totalInManifest: 2, downloadedCount: 1, skippedCount: 1 });
    expect(fetcher).toHaveBeenCalledWith('packs/ict/chapter-01-html-basics.json', 'dev-1');
  });
});
