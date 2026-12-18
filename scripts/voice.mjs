// Nimmt Mixis Stimme auf: erzeugt für jeden Satz der App eine Tondatei in public/voice/.
//
//   node scripts/voice.mjs --dry                 nur zählen, nichts erzeugen
//   node scripts/voice.mjs --voices              verfügbare Stimmen des Kontos anzeigen
//   node scripts/voice.mjs --name Felix          Sätze aufnehmen (bis zum Zeichenlimit)
//
// Weitere Angaben:
//   --max-chars 9500     höchstens so viele Zeichen in diesem Lauf (Schutz für das Guthaben)
//   --tier 2             nur bis zu dieser Stufe (1 = feste Sätze … 4 = alles)
//   --voice <ID>         Stimme (sonst MIXI_VOICE_ID oder die zuletzt benutzte)
//   --model <ID>         Modell (sonst MIXI_VOICE_MODEL)
//   --prune              Aufnahmen löschen, deren Satz es in der App nicht mehr gibt
//   --sample "Text"      einen Probesatz mit der gewählten Stimme nach voice-proben/ schreiben
//
// Der Schlüssel steht nur in der Umgebung oder in der Datei .env (ELEVENLABS_API_KEY) und gelangt nie in die App.
// Bereits vorhandene Sätze werden übersprungen. Ein neuer Lauf macht dort weiter, wo der letzte aufgehört hat.
import { build } from 'esbuild';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const args = process.argv.slice(2);
const flag = (n) => args.includes(`--${n}`);
const opt = (n, d) => {
  const i = args.indexOf(`--${n}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : d;
};

const DIR = resolve('public/voice');
const INDEX = resolve(DIR, 'index.json');
const LOG = resolve('scripts/voice-texts.json');
const API = 'https://api.elevenlabs.io/v1';
// Der Schlüssel darf auch in der Datei .env stehen (ELEVENLABS_API_KEY=...). Sie wird nie angezeigt und nie mitgebaut.
if (!process.env.ELEVENLABS_API_KEY && existsSync('.env')) {
  try {
    process.loadEnvFile('.env');
  } catch {
    /* ältere Node-Version oder leere Datei */
  }
}
const KEY = process.env.ELEVENLABS_API_KEY;
const FORMAT = process.env.MIXI_VOICE_FORMAT ?? 'mp3_44100_64';

const local = resolve(`node_modules/.mixi-voice-${process.pid}.mjs`);
await build({ entryPoints: [resolve('scripts/voice-entry.ts')], bundle: true, format: 'esm', platform: 'node', outfile: local, logLevel: 'error' });
const { collect } = await import(pathToFileURL(local).href);
rmSync(local, { force: true });

const index = existsSync(INDEX) ? JSON.parse(readFileSync(INDEX, 'utf8')) : { ext: 'mp3', voice: '', voiceId: '', model: '', credit: '', clips: [] };
const log = existsSync(LOG) ? JSON.parse(readFileSync(LOG, 'utf8')) : {};
const have = new Set(index.clips.filter((k) => existsSync(resolve(DIR, `${k}.${index.ext}`))));

const lines = collect({ name: opt('name'), jiggerSmall: Number(opt('small', 0)) || undefined, jiggerLarge: Number(opt('large', 0)) || undefined });
const maxTier = Number(opt('tier', 4));
const todo = lines.filter((l) => l.tier <= maxTier && !have.has(l.key));

const chars = (list) => list.reduce((n, l) => n + l.text.length, 0);
console.log('Stufe  Sätze  Zeichen  davon offen');
for (const t of [1, 2, 3, 4]) {
  const all = lines.filter((l) => l.tier === t);
  const open = all.filter((l) => !have.has(l.key));
  console.log(`  ${t}    ${String(all.length).padStart(5)}  ${String(chars(all)).padStart(7)}  ${open.length} Sätze, ${chars(open)} Zeichen`);
}
console.log(`Summe  ${String(lines.length).padStart(5)}  ${String(chars(lines)).padStart(7)}  vorhanden: ${have.size} Aufnahmen`);

async function api(path, init = {}) {
  if (!KEY) throw new Error('ELEVENLABS_API_KEY fehlt. Lege den Schlüssel als Umgebungsvariable fest.');
  const res = await fetch(API + path, { ...init, headers: { 'xi-api-key': KEY, ...(init.headers ?? {}) } });
  if (!res.ok) throw new Error(`${res.status} ${(await res.text()).slice(0, 300)}`);
  return res;
}

if (flag('voices')) {
  const data = await (await api('/voices')).json();
  for (const v of data.voices ?? []) console.log(`${v.voice_id}  ${v.name}  [${v.category ?? ''}] ${Object.values(v.labels ?? {}).join(', ')}`);
  process.exit(0);
}
if (flag('prune')) {
  // Aufnahmen entfernen, deren Satz es in der App nicht mehr gibt (zum Beispiel nach geänderten Anleitungen).
  const wanted = new Set(lines.map((l) => l.key));
  const stale = [...have].filter((k) => !wanted.has(k));
  for (const k of stale) {
    rmSync(resolve(DIR, `${k}.${index.ext}`), { force: true });
    console.log('entfernt:', k, log[k] ?? '');
    delete log[k];
  }
  index.clips = [...have].filter((k) => wanted.has(k)).sort();
  writeFileSync(INDEX, JSON.stringify(index));
  writeFileSync(LOG, JSON.stringify(log, null, 1));
  console.log(`${stale.length} veraltete Aufnahmen entfernt, ${index.clips.length} bleiben.`);
  process.exit(0);
}
if (flag('dry')) {
  if (flag('list')) for (const l of todo) console.log(l.tier, l.text);
  process.exit(0);
}

const voiceId = opt('voice', process.env.MIXI_VOICE_ID ?? index.voiceId);
const model = opt('model', process.env.MIXI_VOICE_MODEL ?? (index.model || 'eleven_multilingual_v2'));
if (!voiceId) throw new Error('Keine Stimme gewählt. Zeige die Stimmen mit --voices und wähle eine mit --voice <ID>.');

async function tts(text) {
  for (let attempt = 0; ; attempt++) {
    try {
      const res = await api(`/text-to-speech/${voiceId}?output_format=${FORMAT}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
        body: JSON.stringify({ text, model_id: model, language_code: /flash|turbo/.test(model) ? 'de' : undefined, voice_settings: { stability: 0.45, similarity_boost: 0.8, style: 0.3, use_speaker_boost: true } }),
      });
      return Buffer.from(await res.arrayBuffer());
    } catch (e) {
      if (attempt >= 3 || !/^(429|5\d\d)/.test(String(e.message))) throw e;
      await new Promise((r) => setTimeout(r, 2000 * (attempt + 1)));
    }
  }
}

const sample = opt('sample');
if (sample) {
  mkdirSync('voice-proben', { recursive: true });
  const file = `voice-proben/${opt('as', voiceId)}.mp3`;
  writeFileSync(file, await tts(sample));
  console.log('Probe geschrieben:', file);
  process.exit(0);
}

if (index.voiceId && index.voiceId !== voiceId && have.size && !flag('mix')) {
  throw new Error(`Die vorhandenen Aufnahmen stammen von einer anderen Stimme (${index.voiceId}). Lösche public/voice oder gib --mix an.`);
}
mkdirSync(DIR, { recursive: true });
const maxChars = Number(opt('max-chars', 9500));
const save = () => {
  index.ext = 'mp3';
  index.voiceId = voiceId;
  index.model = model;
  index.voice = opt('voice-name', index.voice || 'Mixi');
  index.credit = 'Stimme erzeugt mit ElevenLabs (elevenlabs.io)';
  index.clips = [...have].sort();
  writeFileSync(INDEX, JSON.stringify(index));
  writeFileSync(LOG, JSON.stringify(log, null, 1));
};
let used = 0;
let made = 0;
for (const l of todo) {
  if (used + l.text.length > maxChars) break;
  try {
    writeFileSync(resolve(DIR, `${l.key}.mp3`), await tts(l.text));
  } catch (e) {
    console.error('Abbruch:', e.message);
    break;
  }
  have.add(l.key);
  log[l.key] = l.text;
  used += l.text.length;
  made++;
  if (made % 20 === 0) {
    save();
    console.log(`${made} Sätze, ${used} Zeichen …`);
  }
}
save();
const left = todo.length - made;
console.log(`Fertig: ${made} neue Aufnahmen (${used} Zeichen). ${left ? `Noch offen: ${left} Sätze. Starte das Werkzeug später erneut.` : 'Alles aufgenommen.'}`);
