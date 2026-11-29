import { describe, expect, it, vi } from 'vitest';
import { MemoryStorageAdapter } from '../src/storage/storageAdapter';
import { enqueueOfflineAttempt, flushSyncQueue } from '../src/sync/syncQueueService';

describe('syncQueueService', () => {
  it('enqueues offline attempts with unique idempotency keys and flushes cleanly', async () => {
    const storage = new MemoryStorageAdapter();

    const item1 = await enqueueOfflineAttempt(
      {
        userId: '11111111-1111-4111-8111-111111111111',
        deviceId: 'dev-abc',
        packId: 'ict-ch01-html',
        eventType: 'lab_complete',
        payload: { score: 100 },
      },
      storage
    );

    const item2 = await enqueueOfflineAttempt(
      {
        userId: '11111111-1111-4111-8111-111111111111',
        deviceId: 'dev-abc',
        packId: 'grammar-tenses',
        eventType: 'drill_complete',
        payload: { score: 80 },
      },
      storage
    );

    expect(item1.idempotency_key).not.toBe(item2.idempotency_key);
    expect(await storage.getPendingSyncItems()).toHaveLength(2);

    const uploader = vi.fn().mockResolvedValue(undefined);
    const result = await flushSyncQueue(storage, uploader);

    expect(result.uploadedCount).toBe(2);
    expect(uploader).toHaveBeenCalledTimes(1);
    expect(await storage.getPendingSyncItems()).toHaveLength(0);
  });

  it('retains queued items if upload fails so offline attempts are never lost', async () => {
    const storage = new MemoryStorageAdapter();

    await enqueueOfflineAttempt(
      {
        userId: '11111111-1111-4111-8111-111111111111',
        deviceId: 'dev-abc',
        packId: 'math-algebra',
        eventType: 'exam_attempt',
        payload: { score: 90 },
      },
      storage
    );

    const failingUploader = vi.fn().mockRejectedValue(new Error('Network down'));
    await expect(flushSyncQueue(storage, failingUploader)).rejects.toThrow('Network down');
    expect(await storage.getPendingSyncItems()).toHaveLength(1);
  });
});
