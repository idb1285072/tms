import { AppError } from '../types/auth';
import { type SyncEventType, type SyncQueueItem } from '../types/content';
import { getSupabaseClient } from '../services/supabaseClient';
import { getStorageAdapter, type StorageAdapter } from '../storage/storageAdapter';

function createUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return '00000000-0000-4000-8000-000000000000';
}

export interface EnqueueAttemptInput {
  userId: string;
  deviceId: string;
  packId: string;
  eventType: SyncEventType;
  payload: Record<string, unknown>;
}

/** Writes an offline practice/exam attempt to the local sync_queue immediately. */
export async function enqueueOfflineAttempt(
  input: EnqueueAttemptInput,
  storage: StorageAdapter = getStorageAdapter()
): Promise<SyncQueueItem> {
  const item: SyncQueueItem = {
    idempotency_key: createUuid(),
    user_id: input.userId,
    device_id: input.deviceId,
    pack_id: input.packId,
    event_type: input.eventType,
    payload: input.payload,
    client_created_at: new Date().toISOString(),
  };

  await storage.enqueueSyncItem(item);
  return item;
}

export type QueueUploader = (items: SyncQueueItem[]) => Promise<void>;

async function uploadToSupabase(items: SyncQueueItem[]): Promise<void> {
  const supabase = await getSupabaseClient();
  const { error } = await supabase
    .from('sync_queue')
    .upsert(items, { onConflict: 'idempotency_key', ignoreDuplicates: true });

  if (error) {
    throw new AppError('NETWORK_ERROR', error.message);
  }
}

/** Idempotently flushes pending local sync_queue items to Supabase and clears uploaded rows. */
export async function flushSyncQueue(
  storage: StorageAdapter = getStorageAdapter(),
  uploader: QueueUploader = uploadToSupabase
): Promise<{ uploadedCount: number }> {
  const pending = await storage.getPendingSyncItems();
  if (pending.length === 0) {
    return { uploadedCount: 0 };
  }

  await uploader(pending);
  await storage.removeSyncItems(pending.map((item) => item.idempotency_key));
  return { uploadedCount: pending.length };
}
