import { Capacitor } from '@capacitor/core';
import { CapacitorSQLite, SQLiteConnection, type SQLiteDBConnection } from '@capacitor-community/sqlite';
import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import {
  StoredPackRecordSchema,
  SyncQueueItemSchema,
  type StoredPackRecord,
  type SyncQueueItem,
} from '../types/content';

export interface StorageAdapter {
  getAllPacks(): Promise<StoredPackRecord[]>;
  getPack(packId: string): Promise<StoredPackRecord | null>;
  savePack(record: StoredPackRecord): Promise<void>;
  enqueueSyncItem(item: SyncQueueItem): Promise<void>;
  getPendingSyncItems(): Promise<SyncQueueItem[]>;
  removeSyncItems(idempotencyKeys: string[]): Promise<void>;
}

interface McIndexedDb extends DBSchema {
  packs: {
    key: string;
    value: StoredPackRecord;
  };
  sync_queue: {
    key: string;
    value: SyncQueueItem;
  };
}

const DB_NAME = 'master_cottage_offline';
const DB_VERSION = 1;

export class IndexedDbStorageAdapter implements StorageAdapter {
  private dbPromise: Promise<IDBPDatabase<McIndexedDb>> | null = null;

  private getDb(): Promise<IDBPDatabase<McIndexedDb>> {
    this.dbPromise ??= openDB<McIndexedDb>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('packs')) {
          db.createObjectStore('packs', { keyPath: 'meta.id' });
        }
        if (!db.objectStoreNames.contains('sync_queue')) {
          db.createObjectStore('sync_queue', { keyPath: 'idempotency_key' });
        }
      },
    });
    return this.dbPromise;
  }

  public async getAllPacks(): Promise<StoredPackRecord[]> {
    const db = await this.getDb();
    const rows = await db.getAll('packs');
    return rows.map((row) => StoredPackRecordSchema.parse(row));
  }

  public async getPack(packId: string): Promise<StoredPackRecord | null> {
    const db = await this.getDb();
    const row = await db.get('packs', packId);
    return row ? StoredPackRecordSchema.parse(row) : null;
  }

  public async savePack(record: StoredPackRecord): Promise<void> {
    const valid = StoredPackRecordSchema.parse(record);
    const db = await this.getDb();
    await db.put('packs', valid);
  }

  public async enqueueSyncItem(item: SyncQueueItem): Promise<void> {
    const valid = SyncQueueItemSchema.parse(item);
    const db = await this.getDb();
    await db.put('sync_queue', valid);
  }

  public async getPendingSyncItems(): Promise<SyncQueueItem[]> {
    const db = await this.getDb();
    const rows = await db.getAll('sync_queue');
    return rows.map((row) => SyncQueueItemSchema.parse(row));
  }

  public async removeSyncItems(idempotencyKeys: string[]): Promise<void> {
    if (idempotencyKeys.length === 0) return;
    const db = await this.getDb();
    const tx = db.transaction('sync_queue', 'readwrite');
    await Promise.all(idempotencyKeys.map((key) => tx.store.delete(key)));
    await tx.done;
  }
}

export class SqliteStorageAdapter implements StorageAdapter {
  private readonly sqlite = new SQLiteConnection(CapacitorSQLite);
  private db: SQLiteDBConnection | null = null;

  private async getDb(): Promise<SQLiteDBConnection> {
    if (this.db) return this.db;
    const conn = await this.sqlite.createConnection(DB_NAME, false, 'no-encryption', 1, false);
    await conn.open();
    await conn.execute(`
      CREATE TABLE IF NOT EXISTS packs (
        id TEXT PRIMARY KEY NOT NULL,
        payload TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS sync_queue (
        idempotency_key TEXT PRIMARY KEY NOT NULL,
        payload TEXT NOT NULL
      );
    `);
    this.db = conn;
    return conn;
  }

  public async getAllPacks(): Promise<StoredPackRecord[]> {
    const db = await this.getDb();
    const res = await db.query('SELECT payload FROM packs;');
    return (res.values ?? []).map((row: { payload: string }) =>
      StoredPackRecordSchema.parse(JSON.parse(row.payload))
    );
  }

  public async getPack(packId: string): Promise<StoredPackRecord | null> {
    const db = await this.getDb();
    const res = await db.query('SELECT payload FROM packs WHERE id = ?;', [packId]);
    const first = res.values?.[0] as { payload: string } | undefined;
    return first ? StoredPackRecordSchema.parse(JSON.parse(first.payload)) : null;
  }

  public async savePack(record: StoredPackRecord): Promise<void> {
    const valid = StoredPackRecordSchema.parse(record);
    const db = await this.getDb();
    await db.run('INSERT OR REPLACE INTO packs (id, payload) VALUES (?, ?);', [
      valid.meta.id,
      JSON.stringify(valid),
    ]);
  }

  public async enqueueSyncItem(item: SyncQueueItem): Promise<void> {
    const valid = SyncQueueItemSchema.parse(item);
    const db = await this.getDb();
    await db.run('INSERT OR REPLACE INTO sync_queue (idempotency_key, payload) VALUES (?, ?);', [
      valid.idempotency_key,
      JSON.stringify(valid),
    ]);
  }

  public async getPendingSyncItems(): Promise<SyncQueueItem[]> {
    const db = await this.getDb();
    const res = await db.query('SELECT payload FROM sync_queue;');
    return (res.values ?? []).map((row: { payload: string }) =>
      SyncQueueItemSchema.parse(JSON.parse(row.payload))
    );
  }

  public async removeSyncItems(idempotencyKeys: string[]): Promise<void> {
    if (idempotencyKeys.length === 0) return;
    const db = await this.getDb();
    const placeholders = idempotencyKeys.map(() => '?').join(',');
    await db.run(`DELETE FROM sync_queue WHERE idempotency_key IN (${placeholders});`, idempotencyKeys);
  }
}

export class MemoryStorageAdapter implements StorageAdapter {
  private readonly packs = new Map<string, StoredPackRecord>();
  private readonly queue = new Map<string, SyncQueueItem>();

  public getAllPacks(): Promise<StoredPackRecord[]> {
    return Promise.resolve(Array.from(this.packs.values()));
  }

  public getPack(packId: string): Promise<StoredPackRecord | null> {
    return Promise.resolve(this.packs.get(packId) ?? null);
  }

  public savePack(record: StoredPackRecord): Promise<void> {
    const valid = StoredPackRecordSchema.parse(record);
    this.packs.set(valid.meta.id, valid);
    return Promise.resolve();
  }

  public enqueueSyncItem(item: SyncQueueItem): Promise<void> {
    const valid = SyncQueueItemSchema.parse(item);
    this.queue.set(valid.idempotency_key, valid);
    return Promise.resolve();
  }

  public getPendingSyncItems(): Promise<SyncQueueItem[]> {
    return Promise.resolve(Array.from(this.queue.values()));
  }

  public removeSyncItems(idempotencyKeys: string[]): Promise<void> {
    for (const key of idempotencyKeys) {
      this.queue.delete(key);
    }
    return Promise.resolve();
  }
}

let defaultAdapter: StorageAdapter | null = null;

/** Returns the platform-appropriate offline StorageAdapter (SQLite on Android, IndexedDB on Web). */
export function getStorageAdapter(): StorageAdapter {
  if (defaultAdapter) return defaultAdapter;

  if (Capacitor.isNativePlatform()) {
    defaultAdapter = new SqliteStorageAdapter();
  } else if (typeof indexedDB !== 'undefined') {
    defaultAdapter = new IndexedDbStorageAdapter();
  } else {
    defaultAdapter = new MemoryStorageAdapter();
  }

  return defaultAdapter;
}
