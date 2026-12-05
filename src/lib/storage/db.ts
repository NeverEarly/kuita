/*
 * IndexedDB access (U29): signatures and stamps are images, which would quickly fill
 * localStorage. One database with two stores:
 * - "receipts": saved receipts keyed by their id;
 * - "state": single records ("settings", "draft", "reminder", "installHint") keyed by name.
 */

import type { EditorDraft, EditorSettings, SavedReceipt } from "$lib/editor/editor.svelte";
import type { ReminderRecord } from "$lib/export/reminder.svelte";

const DB_NAME = "kuita";
const DB_VERSION = 1;
const RECEIPTS = "receipts";
const STATE = "state";

interface StateRecords {
  settings: EditorSettings;
  draft: EditorDraft;
  reminder: ReminderRecord;
  /** True once the install hint has been shown. */
  installHint: boolean;
}

function request<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => {
      resolve(req.result);
    };
    req.onerror = () => {
      reject(req.error ?? new Error("IndexedDB request failed"));
    };
  });
}

function done(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => {
      resolve();
    };
    tx.onerror = tx.onabort = () => {
      reject(tx.error ?? new Error("IndexedDB transaction failed"));
    };
  });
}

function open(): Promise<IDBDatabase> {
  const req = indexedDB.open(DB_NAME, DB_VERSION);
  req.onupgradeneeded = () => {
    const db = req.result;
    if (!db.objectStoreNames.contains(RECEIPTS)) db.createObjectStore(RECEIPTS, { keyPath: "id" });
    if (!db.objectStoreNames.contains(STATE)) db.createObjectStore(STATE);
  };
  return request(req).then((db) => {
    // A newer version opened in another tab must not stay blocked by this one.
    db.onversionchange = () => {
      db.close();
    };
    return db;
  });
}

export class Database {
  readonly #db: IDBDatabase;

  private constructor(db: IDBDatabase) {
    this.#db = db;
  }

  static async open(): Promise<Database> {
    return new Database(await open());
  }

  async getReceipts(): Promise<SavedReceipt[]> {
    const tx = this.#db.transaction(RECEIPTS, "readonly");
    return request(tx.objectStore(RECEIPTS).getAll() as IDBRequest<SavedReceipt[]>);
  }

  /** Writes and deletes receipts in one transaction. */
  async updateReceipts(put: readonly SavedReceipt[], remove: readonly string[]): Promise<void> {
    const tx = this.#db.transaction(RECEIPTS, "readwrite");
    const store = tx.objectStore(RECEIPTS);
    for (const value of put) store.put(value);
    for (const id of remove) store.delete(id);
    return done(tx);
  }

  async getState<K extends keyof StateRecords>(key: K): Promise<StateRecords[K] | undefined> {
    const tx = this.#db.transaction(STATE, "readonly");
    return request(tx.objectStore(STATE).get(key) as IDBRequest<StateRecords[K] | undefined>);
  }

  async setState<K extends keyof StateRecords>(key: K, value: StateRecords[K]): Promise<void> {
    const tx = this.#db.transaction(STATE, "readwrite");
    tx.objectStore(STATE).put(value, key);
    return done(tx);
  }
}
