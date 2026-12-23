import type { BookEntry } from '../types';

// IndexedDB für das Rezeptbuch und die Fotos. Alles bleibt auf dem Gerät.
// Fällt IndexedDB aus (z. B. privater Modus), wird im Arbeitsspeicher gesammelt.

const DB_NAME = 'mixi-cocktailbar';
const DB_VERSION = 1;
const BOOK = 'book';
const PHOTOS = 'photos';

let dbPromise: Promise<IDBDatabase | null> | null = null;
const memBook = new Map<string, BookEntry>();
const memPhotos = new Map<string, Blob>();

function open(): Promise<IDBDatabase | null> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve) => {
    try {
      if (typeof indexedDB === 'undefined') return resolve(null);
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(BOOK)) db.createObjectStore(BOOK, { keyPath: 'id' });
        if (!db.objectStoreNames.contains(PHOTOS)) db.createObjectStore(PHOTOS);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  return dbPromise;
}

function run<T>(store: string, mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T | undefined> {
  return open().then(
    (db) =>
      new Promise<T | undefined>((resolve) => {
        if (!db) return resolve(undefined);
        try {
          const tx = db.transaction(store, mode);
          const req = fn(tx.objectStore(store));
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => resolve(undefined);
        } catch {
          resolve(undefined);
        }
      }),
  );
}

export async function loadBook(): Promise<BookEntry[]> {
  const all = await run<BookEntry[]>(BOOK, 'readonly', (s) => s.getAll());
  const list = all ?? [...memBook.values()];
  return list.sort((a, b) => b.savedAt - a.savedAt);
}

export async function putEntry(entry: BookEntry): Promise<void> {
  memBook.set(entry.id, entry);
  await run(BOOK, 'readwrite', (s) => s.put(entry));
}

export async function deleteEntry(id: string): Promise<void> {
  memBook.delete(id);
  memPhotos.delete(id);
  await run(BOOK, 'readwrite', (s) => s.delete(id));
  await run(PHOTOS, 'readwrite', (s) => s.delete(id));
}

export async function putPhoto(id: string, blob: Blob): Promise<void> {
  memPhotos.set(id, blob);
  await run(PHOTOS, 'readwrite', (s) => s.put(blob, id));
}

export async function getPhoto(id: string): Promise<Blob | undefined> {
  const blob = await run<Blob>(PHOTOS, 'readonly', (s) => s.get(id));
  return blob ?? memPhotos.get(id);
}

/** Verkleinert ein Foto auf höchstens 1280 px Kantenlänge (spart Speicher). */
export async function shrinkImage(file: Blob, maxSide = 1280): Promise<Blob> {
  try {
    const url = URL.createObjectURL(file);
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = url;
    });
    const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
    canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(url);
    const out = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85));
    return out ?? file;
  } catch {
    return file;
  }
}

let asked = false;
/** Bittet den Browser einmal, das Rezeptbuch nicht von selbst aufzuräumen. */
export function keepStorage(): void {
  if (asked) return;
  asked = true;
  try {
    void navigator.storage?.persist?.().catch(() => false);
  } catch {
    /* nicht unterstützt */
  }
}
