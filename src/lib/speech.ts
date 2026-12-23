// Mixis Stimme.
//
// 1. Gibt es zu jedem Satz eines Textes eine Aufnahme (Ordner public/voice, erzeugt mit
//    scripts/voice.mjs), spielt die App diese natürliche Stimme ab. Die Aufnahmen liegen in
//    der App und funktionieren ohne Internet. Zur Laufzeit geht nichts an einen Dienst.
// 2. Sonst liest die Stimme des Geräts vor (Web Speech API).
//
// Ein Text wird immer ganz von einer der beiden Stimmen gesprochen, nie gemischt.

import { clipKey, sentences, toSpoken, type VoiceIndex } from './clips';
import { audioContext } from './sound';

export { toSpoken };

let volume = 1;
let enabled = true;
let voice: SpeechSynthesisVoice | null = null;
const listeners = new Set<(speaking: boolean) => void>();
const notify = (on: boolean) => listeners.forEach((l) => l(on));

const synthSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;
const audioSupported = typeof window !== 'undefined' && !!((window as any).AudioContext ?? (window as any).webkitAudioContext);
export const speechSupported = synthSupported || audioSupported;

// ── Stimme des Geräts ─────────────────────────────────────────

/** Bewertet, wie gut eine Gerätestimme klingt. Hochwertige Stimmen zuerst. */
function voiceScore(v: SpeechSynthesisVoice): number {
  const n = v.name.toLowerCase();
  let s = 0;
  if (/premium|enhanced|erweitert|natural|neural|online|wavenet/.test(n)) s += 8;
  if (/siri/.test(n)) s += 6;
  if (/google/.test(n)) s += 4;
  if (/anna|petra|katja|vicki|marlene|hedda|helena|amala|seraphina|female/.test(n)) s += 3;
  if (/compact|eloquence|espeak/.test(n)) s -= 6;
  if (v.lang === 'de-DE') s += 1;
  if (v.localService) s += 0.5;
  return s;
}

function pickVoice() {
  if (!synthSupported) return;
  const voices = window.speechSynthesis.getVoices().filter((v) => v.lang?.toLowerCase().startsWith('de'));
  if (!voices.length) return;
  voice = [...voices].sort((a, b) => voiceScore(b) - voiceScore(a))[0];
}

if (synthSupported) {
  pickVoice();
  try {
    window.speechSynthesis.addEventListener('voiceschanged', pickVoice);
  } catch {
    /* ältere Browser */
  }
}

function speakDevice(text: string) {
  if (!synthSupported) return;
  try {
    const synth = window.speechSynthesis;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(toSpoken(text));
    if (!voice) pickVoice();
    if (voice) u.voice = voice;
    u.lang = 'de-DE';
    u.rate = 0.92;
    u.pitch = 1.12;
    u.volume = Math.max(0, Math.min(1, volume));
    u.onstart = () => notify(true);
    u.onend = () => notify(false);
    u.onerror = () => notify(false);
    synth.speak(u);
  } catch {
    /* Vorlesen nicht möglich */
  }
}

// ── Aufgenommene Stimme ───────────────────────────────────────

const VOICE_DIR = './voice/';
let index: VoiceIndex | null = null;
let have = new Set<string>();
const buffers = new Map<string, AudioBuffer>();
const voiceListeners = new Set<() => void>();
let token = 0;
let source: AudioBufferSourceNode | null = null;
/** Zähler für Prüfungen: wie oft welche Stimme gesprochen hat. */
export const voiceStats = { clips: 0, device: 0 };
if (typeof window !== 'undefined') (window as any).__mixiStimme = voiceStats;

/** Angaben zur aufgenommenen Stimme (für den Bereich für Erwachsene). */
export function voiceInfo(): { count: number; voice: string; credit: string } {
  return { count: have.size, voice: index?.voice ?? '', credit: index?.credit ?? '' };
}

export function onVoiceReady(fn: () => void): () => void {
  voiceListeners.add(fn);
  return () => voiceListeners.delete(fn);
}

async function loadIndex() {
  try {
    const res = await fetch(`${VOICE_DIR}index.json`);
    if (!res.ok) return;
    const data = (await res.json()) as VoiceIndex;
    if (!data || !Array.isArray(data.clips)) return;
    index = data;
    have = new Set(data.clips);
    voiceListeners.forEach((l) => l());
    window.setTimeout(() => void warmUp(), 4000);
  } catch {
    /* keine Aufnahmen vorhanden */
  }
}
if (typeof window !== 'undefined' && typeof fetch !== 'undefined') void loadIndex();

const clipUrl = (key: string) => `${VOICE_DIR}${key}.${index?.ext ?? 'mp3'}?v=${encodeURIComponent(index?.voiceId ?? '')}`;

/** Wie viele Aufnahmen schon fest auf dem Gerät liegen (für den Bereich für Erwachsene). */
let stored = 0;
let warming = false;
export const voiceStored = () => ({ have: Math.min(stored, have.size), total: have.size });
const setStored = (n: number) => {
  stored = n;
  voiceListeners.forEach((l) => l());
};

/** Wartet, bis der Service Worker die Seite betreut. Beim allerersten Start dauert das einen Moment. */
async function controlled(sw: ServiceWorkerContainer): Promise<boolean> {
  if (sw.controller) return true;
  await sw.ready;
  if (sw.controller) return true;
  return new Promise((resolve) => {
    const t = window.setTimeout(() => resolve(!!sw.controller), 30000);
    sw.addEventListener('controllerchange', () => { window.clearTimeout(t); resolve(true); }, { once: true });
  });
}

/**
 * Holt nach und nach alle Aufnahmen, damit Mixi später auch ohne Internet natürlich spricht.
 * Läuft nur mit Service Worker und nicht im Datensparmodus. Was fehlt, wird beim
 * nächsten Öffnen oder sobald wieder Internet da ist nachgeholt.
 */
async function warmUp() {
  if (warming || !have.size) return;
  warming = true;
  try {
    const nav = navigator as any;
    if (!nav.serviceWorker || nav.connection?.saveData || !(await controlled(nav.serviceWorker))) return;
    const cache = await caches.open('mixi-stimme');
    // Aufnahmen einer früheren Stimme zählen nicht und werden entfernt.
    const voice = index?.voiceId ?? '';
    const known = new Set<string | undefined>();
    for (const req of await cache.keys()) {
      const url = new URL(req.url);
      if ((url.searchParams.get('v') ?? '') === voice) known.add(url.pathname.split('/').pop()?.split('.')[0]);
      else await cache.delete(req);
    }
    const missing = [...have].filter((k) => !known.has(k));
    let n = have.size - missing.length;
    setStored(n);
    for (let i = 0; i < missing.length; i += 4) {
      if (nav.onLine === false) break;
      const ok = await Promise.all(missing.slice(i, i + 4).map((k) => fetch(clipUrl(k)).then((r) => r.ok, () => false)));
      n += ok.filter(Boolean).length;
      setStored(n);
      await new Promise((r) => setTimeout(r, 120));
    }
  } catch {
    /* dann eben beim nächsten Mal */
  } finally {
    warming = false;
  }
}
if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  const again = () => {
    if (document.visibilityState === 'visible' && stored < have.size) void warmUp();
  };
  window.addEventListener('online', again);
  document.addEventListener('visibilitychange', again);
}

/** Schlüssel aller Sätze, falls es für jeden eine Aufnahme gibt. */
function clipsFor(text: string): string[] | null {
  if (!audioSupported || !have.size) return null;
  const keys = sentences(text).map(clipKey);
  return keys.length && keys.every((k) => have.has(k)) ? keys : null;
}

function decode(ctx: AudioContext, data: ArrayBuffer): Promise<AudioBuffer> {
  return new Promise((resolve, reject) => {
    try {
      const p = ctx.decodeAudioData(data, resolve, reject);
      if (p && typeof (p as Promise<AudioBuffer>).then === 'function') (p as Promise<AudioBuffer>).then(resolve, reject);
    } catch (e) {
      reject(e);
    }
  });
}

async function loadClip(ctx: AudioContext, key: string): Promise<AudioBuffer> {
  const hit = buffers.get(key);
  if (hit) return hit;
  const res = await fetch(clipUrl(key));
  if (!res.ok) throw new Error('Aufnahme fehlt');
  const buf = await decode(ctx, await res.arrayBuffer());
  buffers.set(key, buf);
  if (buffers.size > 80) buffers.delete(buffers.keys().next().value as string);
  return buf;
}

/** Spielt die Sätze nacheinander ab. Liefert false, wenn das nicht möglich war. */
async function playClips(keys: string[], mine: number): Promise<boolean> {
  const ctx = audioContext();
  if (!ctx) return false;
  if (ctx.state !== 'running') {
    // Ohne vorheriges Tippen darf der Browser noch keinen Ton abspielen.
    await Promise.race([ctx.resume().catch(() => {}), new Promise((r) => setTimeout(r, 400))]);
    if ((ctx.state as string) !== 'running') return false;
  }
  let list: AudioBuffer[];
  try {
    list = await Promise.all(keys.map((k) => loadClip(ctx, k)));
  } catch {
    return false;
  }
  if (mine !== token) return true;
  voiceStats.clips++;
  notify(true);
  const gain = ctx.createGain();
  gain.gain.value = Math.max(0, Math.min(1, volume)) * 1.1;
  gain.connect(ctx.destination);
  for (const buf of list) {
    if (mine !== token) break;
    await new Promise<void>((resolve) => {
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.connect(gain);
      src.onended = () => resolve();
      source = src;
      src.start();
    });
    if (mine === token) await new Promise((r) => setTimeout(r, 140));
  }
  if (mine === token) {
    source = null;
    notify(false);
  }
  return true;
}

// ── Öffentliche Funktionen ────────────────────────────────────

export function configureSpeech(o: { volume: number; enabled: boolean }) {
  volume = o.volume;
  enabled = o.enabled;
  if (!enabled) stopSpeaking();
}

export interface SpeakOptions {
  /** auch sprechen, wenn das Vorlesen ausgeschaltet ist (ausdrücklicher Tipp auf den Lautsprecher) */
  force?: boolean;
  /** Ersatztext, falls es für den Haupttext keine Aufnahme gibt (z. B. ohne Namen) */
  alt?: string;
}

export function speak(text: string, opts: boolean | SpeakOptions = false): void {
  const o: SpeakOptions = typeof opts === 'boolean' ? { force: opts } : opts;
  if (!speechSupported || (!enabled && !o.force) || !text) return;
  stopSpeaking();
  const mine = ++token;
  const keys = clipsFor(text) ?? (o.alt ? clipsFor(o.alt) : null);
  if (!keys) {
    voiceStats.device++;
    speakDevice(text);
    return;
  }
  void playClips(keys, mine).then((ok) => {
    if (!ok && mine === token) {
      voiceStats.device++;
      speakDevice(text);
    }
  });
}

export function stopSpeaking(): void {
  token++;
  try {
    source?.stop();
  } catch {
    /* schon beendet */
  }
  source = null;
  if (synthSupported) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      /* egal */
    }
  }
  notify(false);
}

export function onSpeaking(fn: (speaking: boolean) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

// ── Spracheingabe ─────────────────────────────────────────────

type Rec = any;
const RecCtor: any =
  typeof window !== 'undefined' ? (window as any).SpeechRecognition ?? (window as any).webkitSpeechRecognition : undefined;

export const listenSupported = !!RecCtor;

/** Hört einmal zu und liefert den erkannten Text. Gibt eine Stopp-Funktion zurück. */
export function listenOnce(onResult: (text: string) => void, onEnd: (error?: string) => void): () => void {
  if (!RecCtor) {
    onEnd('unsupported');
    return () => {};
  }
  let rec: Rec;
  try {
    rec = new RecCtor();
    rec.lang = 'de-DE';
    rec.interimResults = false;
    rec.maxAlternatives = 3;
    rec.onresult = (e: any) => {
      const text = e.results?.[0]?.[0]?.transcript;
      if (text) onResult(String(text));
    };
    rec.onerror = (e: any) => onEnd(e?.error ?? 'error');
    rec.onend = () => onEnd();
    rec.start();
  } catch {
    onEnd('error');
    return () => {};
  }
  return () => {
    try {
      rec.stop();
    } catch {
      /* egal */
    }
  };
}
