import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { readBackup, type Backup } from '../lib/backup';
import { LINES } from '../data/lines';
import { IconCheck, IconGift, IconLock, IconTrash } from '../art/Icons';
import { IngredientArt } from '../art/IngredientArt';
import { Mixi } from '../art/Mixi';
import { Jigger } from '../art/Tools';
import { APP_NAME, CONFIG, barTitle } from '../config';
import { ALLERGEN_LABELS, CATEGORIES, INGREDIENTS } from '../data/ingredients';
import { WORLDS } from '../data/worlds';
import { aiEnabled } from '../lib/ai';
import { swap } from '../lib/router';
import { sfx } from '../lib/sound';
import { onVoiceReady, speak, voiceInfo, voiceStored } from '../lib/speech';
import { useStore } from '../lib/store';
import type { Allergen, Settings } from '../types';
import { Btn, Screen, Sheet, TopBar } from '../ui/kit';

const ACCENTS: { id: Settings['accent']; name: string; color: string }[] = [
  { id: 'mango', name: 'Mangogelb', color: '#FFB52E' },
  { id: 'berry', name: 'Erdbeerrot', color: '#F2495C' },
  { id: 'teal', name: 'Türkis', color: '#19B5AE' },
  { id: 'lime', name: 'Limettengrün', color: '#9AD13B' },
  { id: 'grape', name: 'Traubenlila', color: '#8A63D2' },
  { id: 'sky', name: 'Himmelblau', color: '#6FC4EE' },
];

const JIGGERS: [number, number][] = [
  [15, 30],
  [20, 40],
  [25, 50],
  [30, 45],
  [30, 60],
];

const SAFETY = [
  'Ausschließlich alkoholfreie Zutaten und Rezepte',
  'Keine Energydrinks und kein Koffein',
  'Nur bekannte, geprüfte Lebensmittel aus einer festen Zutatenliste',
  'Möglichst wenig zugesetzter Zucker und kleine, kindgerechte Portionen',
  'Allergien und ausgeschlossene Zutaten werden bei jedem Rezept berücksichtigt',
  'Schneiden und Pürieren sind als Aufgabe für Erwachsene markiert',
  'Keine heißen Flüssigkeiten im Shaker',
  'Kohlensäure wird niemals geschüttelt, sondern nach dem Schütteln direkt ins Glas gegeben',
  'Keine gefährlichen Dekorationen oder verschluckbaren Kleinteile',
  'Zubereitung grundsätzlich gemeinsam mit einem Erwachsenen',
];

function Section({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="card mt-4 px-4 py-4 sm:px-6">
      <h2 className="m-0 text-xl font-semibold">{title}</h2>
      {hint && <p className="m-0 mt-0.5 font-body text-[0.95rem] font-semibold leading-snug text-ink-soft">{hint}</p>}
      <div className="mt-3">{children}</div>
    </section>
  );
}

function Field({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <div className="mt-3 first:mt-0">
      <label htmlFor={id} className="block font-body text-base font-bold">{label}</label>
      {children}
    </div>
  );
}

const INPUT = 'mt-1 w-full rounded-xl border-2 border-cream-dark bg-white px-3 py-2.5 font-body text-lg font-semibold text-ink outline-none focus:border-ink';

function Toggle({ on, onChange, label, hint }: { on: boolean; onChange: (v: boolean) => void; label: string; hint?: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} className="mt-2 flex w-full items-center gap-3 border-0 bg-transparent p-0 py-1 text-left first:mt-0" onClick={() => { sfx.tap(); onChange(!on); }}>
      <span className={`relative block h-8 w-14 shrink-0 rounded-full transition-colors ${on ? 'bg-teal' : 'bg-cream-dark'}`}>
        <span className={`absolute top-1 block h-6 w-6 rounded-full bg-white shadow transition-all ${on ? 'left-7' : 'left-1'}`} />
      </span>
      <span className="min-w-0">
        <span className="block font-body text-base font-bold leading-tight">{label}</span>
        {hint && <span className="block font-body text-sm font-semibold leading-tight text-ink-soft">{hint}</span>}
      </span>
    </button>
  );
}

function IngredientPicker({ value, onChange, tone }: { value: string[]; onChange: (v: string[]) => void; tone: 'have' | 'ban' }) {
  return (
    <div>
      {CATEGORIES.map((c) => (
        <div key={c.id} className="mt-3 first:mt-0">
          <p className="m-0 font-body text-sm font-extrabold uppercase tracking-wide text-ink-soft">{c.name}</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {INGREDIENTS.filter((i) => i.cat === c.id && i.id !== 'wasser' && (tone === 'ban' ? i.id !== 'eis' : true)).map((i) => {
              const on = value.includes(i.id);
              return (
                <button
                  key={i.id}
                  type="button"
                  aria-pressed={on}
                  className={`flex items-center gap-1 rounded-full border-2 py-0.5 pl-1 pr-3 font-body text-[0.95rem] font-bold transition-colors ${
                    on ? (tone === 'ban' ? 'border-berry bg-berry-light line-through' : 'border-teal bg-teal-light') : 'border-cream-dark bg-white'
                  }`}
                  onClick={() => { sfx.tap(); onChange(on ? value.filter((v) => v !== i.id) : [...value, i.id]); }}
                >
                  <span className="block h-8 w-8"><IngredientArt id={i.id} /></span>
                  {i.name}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

/** Zahlenfeld für den Messbecher. Übernimmt den Wert erst nach dem Tippen, damit man in Ruhe schreiben kann. */
function MlInput({ id, value, onCommit }: { id: string; value: number; onCommit: (n: number) => void }) {
  const [draft, setDraft] = useState<string | null>(null);
  const commit = () => {
    const n = Number(draft);
    if (draft !== null && draft.trim() && Number.isFinite(n) && n !== value) onCommit(n);
    setDraft(null);
  };
  return (
    <input
      id={id}
      type="text"
      inputMode="numeric"
      maxLength={3}
      className={INPUT}
      value={draft ?? String(value)}
      onFocus={(e) => e.target.select()}
      onChange={(e) => setDraft(e.target.value.replace(/\D/g, ''))}
      onBlur={commit}
      onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }}
    />
  );
}

/** Rezeptbuch, Fotos und Orden als Datei sichern und wieder einlesen. */
function BackupSection() {
  const exportAll = useStore((s) => s.exportAll);
  const importAll = useStore((s) => s.importAll);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [found, setFound] = useState<Backup | null>(null);
  const [msg, setMsg] = useState('');

  const prepare = async () => {
    setBusy(true);
    setMsg('');
    try {
      const day = new Date().toLocaleDateString('sv-SE');
      setFile(new File([await exportAll()], `mixi-sicherung-${day}.json`, { type: 'application/json' }));
    } catch {
      setMsg('Die Sicherung hat nicht geklappt. Bitte versuche es noch einmal.');
    }
    setBusy(false);
  };
  // Eigener Schritt, denn das iPad öffnet das Teilen-Menü nur direkt nach einem Tippen.
  const store = async (f: File) => {
    const nav = navigator as any;
    const touch = window.matchMedia?.('(pointer: coarse)').matches;
    if (touch && nav.canShare?.({ files: [f] })) {
      try {
        await nav.share({ files: [f] });
        setMsg('Die Sicherung wurde weitergegeben.');
        setFile(null);
        return;
      } catch (e) {
        if ((e as Error)?.name === 'AbortError') return;
      }
    }
    const url = URL.createObjectURL(f);
    const a = document.createElement('a');
    a.href = url;
    a.download = f.name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 60000);
    setMsg('Die Sicherung liegt bei den Downloads.');
    setFile(null);
  };
  const pick = async (f?: File) => {
    if (!f) return;
    setMsg('');
    const b = readBackup(await f.text().catch(() => ''));
    if (b) setFound(b);
    else setMsg('Diese Datei ist keine Sicherung von Mixi.');
  };
  const restore = async (b: Backup) => {
    setFound(null);
    setBusy(true);
    try {
      const n = await importAll(b);
      sfx.success();
      setMsg(n === 0 ? 'Alles übernommen. Neue Rezepte waren nicht dabei.' : `Alles übernommen, dazu ${n === 1 ? 'ein Rezept' : `${n} Rezepte`} ins Rezeptbuch gelegt.`);
    } catch {
      setMsg('Das Einlesen hat nicht geklappt. Bitte versuche es noch einmal.');
    }
    setBusy(false);
  };

  return (
    <Section title="Sicherung" hint="Speichert Rezeptbuch, Fotos, Orden und Einstellungen in einer Datei. Praktisch für ein neues Gerät oder falls die App einmal gelöscht wird. Die Datei enthält den Namen und die Fotos, also bitte gut aufheben.">
      <div className="flex flex-wrap gap-3">
        {file ? (
          <Btn size="sm" color="teal" onClick={() => void store(file)}>
            <IconCheck size={22} /> Datei jetzt ablegen
          </Btn>
        ) : (
          <Btn size="sm" color="mango" disabled={busy} onClick={() => void prepare()}>Sicherung erstellen</Btn>
        )}
        <label className={`btn btn-sm btn-cream cursor-pointer ${busy ? 'pointer-events-none opacity-60' : ''}`}>
          Sicherung einlesen
          <input id="p-sicherung" type="file" accept=".json,application/json" className="sr-only" onChange={(e) => { void pick(e.target.files?.[0]); e.target.value = ''; }} />
        </label>
      </div>
      {msg && <p role="status" className="m-0 mt-3 font-body text-[0.95rem] font-bold leading-snug">{msg}</p>}
      <Sheet open={!!found} onClose={() => setFound(null)}>
        {found && (
          <div className="flex flex-col items-center pb-4 text-center">
            <div className="h-24 w-24"><Mixi size="100%" mood="happy" /></div>
            <p className="m-0 mt-2 text-2xl font-semibold">Diese Sicherung einlesen?</p>
            <p className="m-0 mt-1 font-body text-base font-bold text-ink-soft">
              Sie enthält {found.book.length === 1 ? 'ein Rezept' : `${found.book.length} Rezepte`} und {found.stats.badges?.length === 1 ? 'einen Orden' : `${found.stats.badges?.length ?? 0} Orden`}. Vorhandene Rezepte bleiben erhalten, die Einstellungen kommen aus der Datei. Allergien werden nur ergänzt, nie entfernt.
            </p>
            <div className="mt-4 flex w-full gap-3">
              <Btn color="cream" className="flex-1" onClick={() => setFound(null)}>Abbrechen</Btn>
              <Btn color="teal" className="flex-1" onClick={() => void restore(found)}>Einlesen</Btn>
            </div>
          </div>
        )}
      </Sheet>
    </Section>
  );
}

/** Kleine Rechenaufgabe, damit Kinder nicht versehentlich in den Bereich geraten. */
function Gate({ onOpen }: { onOpen: () => void }) {
  const [a, b] = useMemo(() => [6 + Math.floor(Math.random() * 4), 3 + Math.floor(Math.random() * 6)], []);
  const [value, setValue] = useState('');
  const [wrong, setWrong] = useState(false);
  const press = (d: string) => {
    sfx.tap();
    const next = (value + d).slice(0, 3);
    setValue(next);
    setWrong(false);
    if (Number(next) === a * b) {
      sfx.success();
      onOpen();
    } else if (next.length >= String(a * b).length) {
      sfx.no();
      setWrong(true);
      window.setTimeout(() => setValue(''), 500);
    }
  };
  return (
    <div className="flex h-full flex-col items-center justify-center px-6 pb-10 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-cream-light text-ink-soft shadow-[0_4px_0_#e9d3a2]"><IconLock size={34} /></span>
      <h2 className="m-0 mt-3 text-2xl font-semibold">Nur für Erwachsene</h2>
      <p className="m-0 mt-1 font-body text-lg font-bold text-ink-soft">Bitte kurz rechnen</p>
      <p className={`m-0 mt-3 text-4xl font-semibold ${wrong ? 'text-berry' : ''}`} aria-live="polite">
        {a} × {b} = <span className="inline-block min-w-[3ch] rounded-xl bg-white px-2 text-left shadow-[inset_0_0_0_3px_#f5e2b8]">{value || '\u00a0'}</span>
      </p>
      <div className="mt-5 grid grid-cols-5 gap-2">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map((d) => (
          <button key={d} type="button" className="btn btn-cream btn-round !text-2xl" onClick={() => press(d)}>{d}</button>
        ))}
      </div>
    </div>
  );
}

export function Parents() {
  const settings = useStore((s) => s.settings);
  const setSettings = useStore((s) => s.setSettings);
  const resetAll = useStore((s) => s.resetAll);
  const bookCount = useStore((s) => s.book.length);
  const [open, setOpen] = useState(false);
  const [ask, setAsk] = useState(false);
  const [voice, setVoice] = useState(voiceInfo);
  const [stored, setStored] = useState(voiceStored);
  useEffect(() => onVoiceReady(() => { setVoice(voiceInfo()); setStored(voiceStored()); }), []);
  const set = (patch: Partial<Settings>) => setSettings(patch);
  const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  const setJigger = (small: number, large: number) => {
    const s = Math.max(5, Math.min(60, Math.round(small) || 15));
    const l = Math.max(s + 5, Math.min(100, Math.round(large) || 30));
    set({ jiggerSmall: s, jiggerLarge: l });
  };

  return (
    <Screen className="paper">
      <TopBar title="Für Erwachsene" />
      <div className="safe-x safe-bottom no-scrollbar mx-auto min-h-0 w-full max-w-3xl flex-1 overflow-y-auto">
        {!open ? (
          <Gate onOpen={() => setOpen(true)} />
        ) : (
          <div className="pb-10">
            <p className="m-0 font-body text-base font-semibold leading-snug text-ink-soft">
              Hier richtest du die Cocktailbar ein. Alle Angaben bleiben auf diesem Gerät und werden sofort gespeichert.
            </p>

            <Section title="Kind und Bar">
              <Field id="p-name" label="Vorname des Kindes">
                <input id="p-name" className={INPUT} value={settings.childName} maxLength={24} placeholder="zum Beispiel Felix" autoComplete="off" onChange={(e) => set({ childName: e.target.value })} />
              </Field>
              <Field id="p-bar" label="Name der Bar">
                <input id="p-bar" className={INPUT} value={settings.barName} maxLength={40} placeholder={barTitle({ childName: settings.childName, barName: '' })} autoComplete="off" onChange={(e) => set({ barName: e.target.value })} />
              </Field>
              <p className="m-0 mt-2 font-body text-sm font-semibold text-ink-soft">Angezeigt wird „{barTitle(settings)}“.</p>
            </Section>

            <Section title="Widmung im Geschenk" hint="Erscheint beim ersten Öffnen und über den Knopf „Geschenk“ auf der Startseite.">
              <Field id="p-widmung" label="Text">
                <textarea id="p-widmung" className={`${INPUT} resize-none`} rows={3} maxLength={240} value={settings.dedication} onChange={(e) => set({ dedication: e.target.value })} />
              </Field>
              <Field id="p-sign" label="Unterschrift">
                <input id="p-sign" className={INPUT} value={settings.signature} maxLength={60} onChange={(e) => set({ signature: e.target.value })} />
              </Field>
              <Btn size="sm" color="berry" className="mt-3" onClick={() => { set({ introSeen: false }); swap('start'); }}>
                <IconGift size={22} /> Geschenk noch einmal zeigen
              </Btn>
            </Section>

            <Section title="Lieblingsfarbe" hint="Färbt die wichtigsten Knöpfe der App.">
              <div className="flex flex-wrap gap-3">
                {ACCENTS.map((a) => (
                  <button key={a.id} type="button" aria-pressed={settings.accent === a.id} aria-label={a.name} title={a.name} className="relative h-14 w-14 rounded-full border-0" style={{ background: a.color, boxShadow: settings.accent === a.id ? '0 0 0 4px #fffaee, 0 0 0 8px #1d2b5f' : '0 4px 0 rgba(29,43,95,0.25)' }} onClick={() => { sfx.pop(); set({ accent: a.id }); }}>
                    {settings.accent === a.id && <span className="absolute inset-0 flex items-center justify-center text-ink"><IconCheck size={28} strokeWidth={3.4} /></span>}
                  </button>
                ))}
              </div>
            </Section>

            <Section title="Lieblingswelten" hint="Stehen bei den Abenteuern vorn und kommen bei „Überrasch mich!“ öfter vor.">
              <div className="flex flex-wrap gap-2">
                {WORLDS.map((w) => {
                  const on = settings.favoriteWorlds.includes(w.id);
                  return (
                    <button key={w.id} type="button" aria-pressed={on} className={`chip !py-2 text-base ${on ? 'is-on' : ''}`} onClick={() => { sfx.tap(); set({ favoriteWorlds: toggle(settings.favoriteWorlds, w.id) }); }}>
                      {w.name}
                    </button>
                  );
                })}
              </div>
            </Section>

            <Section title="Allergien und Unverträglichkeiten" hint="Zutaten mit diesen Allergenen werden nie angeboten und in keinem Rezept verwendet.">
              <div className="flex flex-wrap gap-2">
                {(Object.keys(ALLERGEN_LABELS) as Allergen[]).map((a) => {
                  const on = settings.allergies.includes(a);
                  return (
                    <button key={a} type="button" aria-pressed={on} className={`chip !py-2 text-base ${on ? '!bg-berry !text-white !shadow-[0_3px_0_#bf2940]' : ''}`} onClick={() => { sfx.tap(); set({ allergies: toggle(settings.allergies, a) }); }}>
                      {ALLERGEN_LABELS[a]}
                    </button>
                  );
                })}
              </div>
              <p className="m-0 mt-3 font-body text-sm font-semibold leading-snug text-ink-soft">
                Die App ersetzt keine ärztliche Beratung. Bitte prüfe bei Allergien zusätzlich die Zutatenlisten der gekauften Produkte.
              </p>
            </Section>

            <Section title="Zutaten ausschließen" hint="Angetippte Zutaten verschwinden aus der Zutatenbar und aus allen Rezepten.">
              <IngredientPicker tone="ban" value={settings.excluded} onChange={(v) => set({ excluded: v })} />
            </Section>

            <Section title="Vorrat zu Hause" hint="Tippe an, was gerade da ist. Die App schlägt dann bevorzugt passende Rezepte vor. Ohne Auswahl gilt alles als vorhanden.">
              <IngredientPicker tone="have" value={settings.pantry} onChange={(v) => set({ pantry: v })} />
              {settings.pantry.length > 0 && (
                <Btn size="sm" color="cream" className="mt-3" onClick={() => set({ pantry: [] })}>Auswahl leeren</Btn>
              )}
            </Section>

            <Section title="Messbecher" hint="Miss beide Seiten einmal mit Wasser aus. Alle Rezepte rechnen dann in deinen Messbechern.">
              <div className="flex flex-wrap gap-2">
                {JIGGERS.map(([s, l]) => {
                  const on = settings.jiggerSmall === s && settings.jiggerLarge === l;
                  return (
                    <button key={`${s}-${l}`} type="button" aria-pressed={on} className={`chip !py-2 text-base ${on ? 'is-on' : ''}`} onClick={() => { sfx.tap(); setJigger(s, l); }}>
                      {s} / {l} ml
                    </button>
                  );
                })}
              </div>
              <div className="mt-3 flex items-end gap-4">
                <div className="flex shrink-0 items-end gap-1">
                  <Jigger up="small" liquid="#F2495C" size={48} />
                  <Jigger up="large" liquid="#FFB52E" size={60} />
                </div>
                <div className="grid flex-1 grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="p-js" className="block font-body text-sm font-bold">Kleine Seite (ml)</label>
                    <MlInput id="p-js" value={settings.jiggerSmall} onCommit={(n) => setJigger(n, settings.jiggerLarge)} />
                  </div>
                  <div>
                    <label htmlFor="p-jl" className="block font-body text-sm font-bold">Große Seite (ml)</label>
                    <MlInput id="p-jl" value={settings.jiggerLarge} onCommit={(n) => setJigger(settings.jiggerSmall, n)} />
                  </div>
                </div>
              </div>
              <p className="m-0 mt-2 font-body text-sm font-semibold text-ink-soft">
                Beispiel: 60 ml sind {60 / settings.jiggerLarge === Math.round(60 / settings.jiggerLarge) ? `${60 / settings.jiggerLarge} große Messbecher` : `etwa ${Math.round((60 / settings.jiggerLarge) * 2) / 2} große Messbecher`}. Der Shaker fasst {CONFIG.shakerVolume} ml und wird höchstens zu zwei Fünfteln gefüllt.
              </p>
            </Section>

            <Section title="Küche">
              <Toggle on={settings.hasBlender} onChange={(v) => set({ hasBlender: v })} label="Ein Pürierstab oder Mixer ist vorhanden" hint="Festes Obst wie Mango, Apfel oder Trauben püriert dann ein Erwachsener. Ohne Gerät kommt es in kleinen Stücken direkt ins Glas." />
            </Section>

            <Section title="Ton und Vorlesen">
              <label htmlFor="p-vol" className="block font-body text-base font-bold">Lautstärke</label>
              <input id="p-vol" type="range" min={0} max={1} step={0.05} value={settings.volume} className="mt-2 w-full accent-[#19B5AE]" onChange={(e) => set({ volume: Number(e.target.value) })} onPointerUp={() => sfx.pop()} />
              <p className="m-0 mt-3 rounded-xl bg-white px-3 py-2 font-body text-sm font-semibold leading-snug text-ink-soft">
                {voice.count > 0
                  ? `Mixi spricht mit einer aufgenommenen, natürlichen Stimme (${voice.count} Sätze). Alles andere liest die Stimme des Geräts. ${voice.credit}.`
                  : 'Mixi spricht mit der Stimme dieses Geräts. Auf iPhone und iPad klingt sie schöner, wenn in den Einstellungen unter Bedienungshilfen, Gesprochene Inhalte, Stimmen eine deutsche Stimme in der Qualität „Erweitert“ oder „Premium“ geladen ist.'}
              </p>
              {voice.count > 0 && (
                <p className="m-0 mt-2 font-body text-sm font-semibold leading-snug text-ink-soft" data-testid="stimme-offline">
                  {stored.have >= stored.total
                    ? 'Die Stimme ist vollständig auf dem Gerät gespeichert und klappt auch ohne Internet.'
                    : `Die Stimme wird für die Nutzung ohne Internet geladen, ${stored.have} von ${stored.total} Sätzen sind schon da. Bitte die App so lange im WLAN offen lassen.`}
                </p>
              )}
              <div className="mt-3">
                <Toggle on={settings.speech} onChange={(v) => { set({ speech: v }); if (v) window.setTimeout(() => speak(LINES.hello, true), 100); }} label="Vorlesen einschalten" hint="Ausgeschaltet spricht Mixi nur, wenn man auf einen Lautsprecher tippt." />
                <Toggle on={settings.autoRead} onChange={(v) => set({ autoRead: v })} label="Automatisch vorlesen" hint="Mixi liest neue Seiten und jeden Zubereitungsschritt von selbst vor." />
              </div>
            </Section>

            <BackupSection />

            <Section title="Sicherheit">
              <ul className="m-0 list-none p-0">
                {SAFETY.map((s) => (
                  <li key={s} className="flex items-start gap-2 py-0.5 font-body text-[0.95rem] font-semibold leading-snug">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-lime text-ink"><IconCheck size={14} strokeWidth={3.6} /></span>
                    {s}
                  </li>
                ))}
              </ul>
              <p className="m-0 mt-2 font-body text-sm font-semibold leading-snug text-ink-soft">
                Jedes Rezept durchläuft vor der Anzeige eine automatische Prüfung. Das Ergebnis steht auf der Rezeptkarte unter „Mixi-Check“.
              </p>
            </Section>

            <Section title="Datenschutz">
              <p className="m-0 font-body text-[0.95rem] font-semibold leading-snug">
                Keine Anmeldung, keine Werbung, keine Käufe, kein Tracking. Name, Rezepte, Fotos und Einstellungen liegen ausschließlich auf diesem Gerät.
                {aiEnabled ? ' Für Namen und Geschichten ist ein eigener KI-Dienst eingerichtet. Dorthin gehen nur Zutaten und Welt, niemals der Name oder Fotos.' : ' Die Rezepte entstehen vollständig auf dem Gerät, ohne Internetdienst.'}
              </p>
              <Btn size="sm" color="cream" className="mt-3" onClick={() => setAsk(true)}>
                <IconTrash size={22} /> Alle Daten löschen
              </Btn>
            </Section>

            <p className="m-0 mt-5 text-center font-body text-sm font-semibold text-ink-faint">{APP_NAME}</p>
          </div>
        )}
      </div>

      <Sheet open={ask} onClose={() => setAsk(false)}>
        <div className="flex flex-col items-center pb-4 text-center">
          <div className="h-24 w-24"><Mixi size="100%" mood="think" /></div>
          <p className="m-0 mt-2 text-2xl font-semibold">Wirklich alles löschen?</p>
          <p className="m-0 mt-1 font-body text-base font-bold text-ink-soft">
            Einstellungen, Orden{bookCount ? `, ${bookCount === 1 ? 'ein Rezept' : `${bookCount} Rezepte`}` : ''} und Fotos werden von diesem Gerät entfernt.
          </p>
          <div className="mt-4 flex w-full gap-3">
            <Btn color="cream" className="flex-1" onClick={() => setAsk(false)}>Abbrechen</Btn>
            <Btn color="berry" className="flex-1" sound="remove" onClick={() => { setAsk(false); void resetAll().then(() => swap('start')); }}>
              <IconTrash size={24} /> Löschen
            </Btn>
          </div>
        </div>
      </Sheet>
    </Screen>
  );
}
