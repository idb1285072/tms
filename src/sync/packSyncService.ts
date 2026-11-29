import { AppError } from '../types/auth';
import {
  ContentPackSchema,
  ManifestSchema,
  type ContentPack,
  type Manifest,
  type PackMeta,
} from '../types/content';
import { getSupabaseClient } from '../services/supabaseClient';
import { getStorageAdapter, type StorageAdapter } from '../storage/storageAdapter';

export type ContentFetcher = (path: string, deviceId: string) => Promise<unknown>;

async function fetchViaContentProxy(path: string, deviceId: string): Promise<unknown> {
  const supabase = await getSupabaseClient();
  const res = await supabase.functions.invoke<unknown>('content-proxy', {
    body: { path, deviceId },
  });

  if (res.error) {
    const msg = res.error instanceof Error ? res.error.message : 'Failed to fetch content.';
    throw new AppError('NETWORK_ERROR', msg);
  }

  return res.data;
}

/** Computes which packs in the remote manifest are missing or have a changed version/sha256. */
export async function computePacksToDownload(
  manifest: Manifest,
  storage: StorageAdapter = getStorageAdapter()
): Promise<PackMeta[]> {
  const localPacks = await storage.getAllPacks();
  const localById = new Map(localPacks.map((p) => [p.meta.id, p.meta]));

  return manifest.packs.filter((remote) => {
    const local = localById.get(remote.id);
    if (!local) return true;
    return local.version !== remote.version || local.sha256 !== remote.sha256;
  });
}

export interface PackSyncSummary {
  totalInManifest: number;
  downloadedCount: number;
  skippedCount: number;
}

/**
 * Fetches manifest.json via content-proxy, compares version + sha256 against local storage,
 * and downloads only new or updated packs.
 */
export async function syncContentPacks(
  deviceId: string,
  storage: StorageAdapter = getStorageAdapter(),
  fetcher: ContentFetcher = fetchViaContentProxy
): Promise<PackSyncSummary> {
  const rawManifest = await fetcher('manifest.json', deviceId);
  const manifest = ManifestSchema.parse(rawManifest);

  const toDownload = await computePacksToDownload(manifest, storage);

  for (const meta of toDownload) {
    const rawPack = await fetcher(meta.path, deviceId);
    const pack: ContentPack = ContentPackSchema.parse(rawPack);
    await storage.savePack({
      meta,
      pack,
      downloadedAt: new Date().toISOString(),
    });
  }

  return {
    totalInManifest: manifest.packs.length,
    downloadedCount: toDownload.length,
    skippedCount: manifest.packs.length - toDownload.length,
  };
}
