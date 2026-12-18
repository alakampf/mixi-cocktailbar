// Kleine, fehlertolerante Hülle um localStorage.
// Wenn der Browser keinen Speicher erlaubt, läuft die App im Arbeitsspeicher weiter.

const mem = new Map<string, string>();

export function load<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key) ?? mem.get(key);
    if (raw == null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    const raw = mem.get(key);
    if (raw == null) return fallback;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  }
}

export function save(key: string, value: unknown): void {
  const raw = JSON.stringify(value);
  mem.set(key, raw);
  try {
    window.localStorage.setItem(key, raw);
  } catch {
    /* Speicher nicht verfügbar */
  }
}

export function remove(key: string): void {
  mem.delete(key);
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* egal */
  }
}
