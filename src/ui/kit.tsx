import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { IconBack, IconClose, IconMute, IconSpeaker, IconStar } from '../art/Icons';
import { Mixi, type MixiMood } from '../art/Mixi';
import { Jigger } from '../art/Tools';
import type { JiggerParts } from '../engine/amounts';
import { back } from '../lib/router';
import { sfx, unlockSound } from '../lib/sound';
import { onSpeaking, speak, speechSupported, stopSpeaking } from '../lib/speech';
import { useStore } from '../lib/store';

// Wiederverwendbare Bedienelemente.

type Color = 'accent' | 'mango' | 'berry' | 'teal' | 'lime' | 'grape' | 'sky' | 'ink' | 'cream';

interface BtnProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  color?: Color;
  size?: 'sm' | 'md' | 'lg';
  round?: boolean;
  shine?: boolean;
  /** Ton beim Tippen */
  sound?: keyof typeof sfx | false;
  label?: string;
}

export function Btn({ color = 'accent', size = 'md', round, shine, sound = 'tap', label, className = '', onClick, children, ...rest }: BtnProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`btn ${color === 'accent' ? '' : `btn-${color}`} ${size === 'lg' ? 'btn-lg' : size === 'sm' ? 'btn-sm' : ''} ${round ? 'btn-round' : ''} ${shine ? 'btn-shine' : ''} ${className}`}
      onClick={(e) => {
        unlockSound();
        if (sound) sfx[sound]();
        onClick?.(e);
      }}
      {...rest}
    >
      {children}
    </button>
  );
}

/** Liest einen Text vor. Zweites Tippen stoppt. */
export function SpeakBtn({ text, size = 'md', color = 'sky', className = '' }: { text: string; size?: 'sm' | 'md'; color?: Color; className?: string }) {
  const [on, setOn] = useState(false);
  const mine = useRef(false);
  useEffect(
    () =>
      onSpeaking((s) => {
        if (!s) {
          mine.current = false;
          setOn(false);
        }
      }),
    [],
  );
  if (!speechSupported) return null;
  return (
    <Btn
      round
      size={size}
      color={color}
      sound={false}
      label="Vorlesen"
      className={`no-print ${className}`}
      onClick={() => {
        if (on) {
          stopSpeaking();
          return;
        }
        mine.current = true;
        setOn(true);
        speak(text, true);
      }}
    >
      <motion.span animate={on ? { scale: [1, 1.18, 1] } : { scale: 1 }} transition={{ duration: 0.6, repeat: on ? Infinity : 0 }} className="flex">
        <IconSpeaker size={size === 'sm' ? 24 : 30} />
      </motion.span>
    </Btn>
  );
}

/** Mixi mit Sprechblase. Liest den Text automatisch vor, wenn das eingestellt ist. */
export function MixiSays({
  text,
  mood = 'happy',
  size = 104,
  alt,
  auto = true,
  shaking,
  waving,
  className = '',
  children,
}: {
  text: string;
  /** Ersatztext für die aufgenommene Stimme, z. B. ohne Namen */
  alt?: string;
  mood?: MixiMood;
  size?: number;
  auto?: boolean;
  shaking?: boolean;
  waving?: boolean;
  className?: string;
  children?: ReactNode;
}) {
  const autoRead = useStore((s) => s.settings.autoRead && s.settings.speech);
  useEffect(() => {
    if (!auto || !autoRead) return;
    const t = window.setTimeout(() => speak(text, { alt }), 350);
    return () => window.clearTimeout(t);
  }, [text, auto, autoRead]);
  return (
    <div className={`flex items-end gap-3 ${className}`}>
      <button type="button" className="shrink-0 border-0 bg-transparent p-0" aria-label="Mixi liest vor" onClick={() => { unlockSound(); speak(text, { force: true, alt }); }}>
        <Mixi size={size} mood={mood} shaking={shaking} waving={waving} />
      </button>
      <AnimatePresence mode="wait">
        <motion.div
          key={text}
          initial={{ opacity: 0, scale: 0.9, x: -8 }}
          animate={{ opacity: 1, scale: 1, x: 0 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ type: 'spring', stiffness: 380, damping: 26 }}
          className="bubble mb-3 min-w-0 px-4 py-3"
        >
          <p className="m-0 text-[1.15rem] font-semibold leading-snug sm:text-[1.3rem]">{text}</p>
          {children}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export function TopBar({ title, onBack, right, tone = 'light' }: { title?: string; onBack?: () => void; right?: ReactNode; tone?: 'light' | 'dark' }) {
  return (
    <header className="no-print safe-top safe-x relative z-20 flex shrink-0 items-center gap-3 pb-2">
      <Btn round size="sm" color="cream" label="Zurück" onClick={onBack ?? (() => back())}>
        <IconBack />
      </Btn>
      <h1 className={`m-0 min-w-0 flex-1 truncate text-[1.35rem] font-semibold sm:text-2xl ${tone === 'dark' ? 'text-white' : 'text-ink'}`}>{title}</h1>
      <div className="flex shrink-0 items-center gap-2">{right}</div>
    </header>
  );
}

/** Ton an oder aus (Vorlesen und Effekte). */
export function SoundToggle() {
  const speech = useStore((s) => s.settings.speech);
  const volume = useStore((s) => s.settings.volume);
  const setSettings = useStore((s) => s.setSettings);
  const on = speech && volume > 0;
  return (
    <Btn
      round
      size="sm"
      color="cream"
      sound={false}
      label={on ? 'Ton ausschalten' : 'Ton einschalten'}
      onClick={() => {
        if (on) {
          stopSpeaking();
          setSettings({ speech: false, volume: 0 });
        } else {
          setSettings({ speech: true, volume: 0.7 });
          sfx.pop();
        }
      }}
    >
      {on ? <IconSpeaker size={24} /> : <IconMute size={24} />}
    </Btn>
  );
}

/** Seitenwechsel mit sanfter Bewegung. */
export function Screen({ children, className = '', style }: { children: ReactNode; className?: string; style?: React.CSSProperties }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.99 }}
      transition={{ duration: 0.28, ease: [0.2, 0.8, 0.2, 1] }}
      className={`absolute inset-0 flex flex-col overflow-hidden ${className}`}
      style={style}
    >
      {children}
    </motion.div>
  );
}

/** Blatt, das von unten hereinfährt (Dialoge). */
export function Sheet({ open, onClose, children, tone = 'cream' }: { open: boolean; onClose?: () => void; children: ReactNode; tone?: 'cream' | 'white' }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="no-print fixed inset-0 z-50 flex items-end justify-center sm:items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-ink/45" onClick={onClose} />
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{ y: 80, scale: 0.96 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            className={`safe-bottom relative max-h-[92%] w-full max-w-xl overflow-y-auto rounded-t-[2.2rem] px-5 pt-5 sm:rounded-[2.2rem] sm:pb-6 ${tone === 'white' ? 'bg-white' : 'bg-cream'}`}
          >
            {onClose && (
              <Btn round size="sm" color="cream" label="Schließen" className="absolute right-3 top-3 z-10" onClick={onClose}>
                <IconClose size={22} />
              </Btn>
            )}
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Stars({ value, max = 5, size = 34, onChange, color = '#FFB52E' }: { value: number; max?: number; size?: number; onChange?: (v: number) => void; color?: string }) {
  return (
    <div className="flex items-center" role={onChange ? 'radiogroup' : 'img'} aria-label={`${value} von ${max} Sternen`}>
      {Array.from({ length: max }, (_, i) => {
        const on = i < value;
        const star = (
          <motion.span key={i} animate={on ? { scale: [1, 1.25, 1] } : { scale: 1 }} transition={{ duration: 0.3 }} className="flex" style={{ color: on ? color : '#D9C9A3' }}>
            <IconStar size={size} filled={on} stroke={on ? '#1D2B5F' : '#C9B78C'} strokeWidth={on ? 1.8 : 2} />
          </motion.span>
        );
        if (!onChange) return star;
        return (
          <button key={i} type="button" role="radio" aria-checked={value === i + 1} aria-label={`${i + 1} Sterne`} className="border-0 bg-transparent p-0.5" onClick={() => { sfx.pop(); onChange(value === i + 1 ? i : i + 1); }}>
            {star}
          </button>
        );
      })}
    </div>
  );
}

/** Messbecher-Menge als Bild: große und kleine Messbecher, Barlöffel als Punkte. */
export function JiggerRow({ parts, color, size = 34 }: { parts: JiggerParts; color?: string; size?: number }) {
  const cap = (n: number) => Math.min(n, 8);
  return (
    <div className="flex flex-wrap items-end gap-x-0.5 gap-y-1">
      {Array.from({ length: cap(parts.large) }, (_, i) => (
        <Jigger key={`l${i}`} up="large" liquid={color} size={size} />
      ))}
      {Array.from({ length: cap(parts.small) }, (_, i) => (
        <Jigger key={`s${i}`} up="small" liquid={color} size={size * 0.82} />
      ))}
      {Array.from({ length: cap(parts.spoons) }, (_, i) => (
        <svg key={`p${i}`} viewBox="0 0 40 60" width={size * 0.5} height={size * 0.75} aria-hidden="true">
          <path d="M20 4V34" stroke="#1D2B5F" strokeWidth={5} strokeLinecap="round" />
          <ellipse cx={20} cy={44} rx={12} ry={14} fill={color ?? '#DCE5F2'} stroke="#1D2B5F" strokeWidth={3.5} />
        </svg>
      ))}
    </div>
  );
}

/** Konfetti-Regen. */
export function Confetti({ count = 70 }: { count?: number }) {
  const pieces = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        x: Math.random() * 100,
        delay: Math.random() * 0.8,
        dur: 2.2 + Math.random() * 1.8,
        rot: Math.random() * 720 - 360,
        size: 8 + Math.random() * 10,
        color: ['#FFB52E', '#F2495C', '#19B5AE', '#9AD13B', '#8A63D2', '#6FC4EE'][i % 6],
        round: i % 3 === 0,
        drift: Math.random() * 80 - 40,
      })),
    [count],
  );
  return (
    <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden" aria-hidden="true">
      {pieces.map((p, i) => (
        <motion.span
          key={i}
          className="absolute top-0 block"
          style={{ left: `${p.x}%`, width: p.size, height: p.round ? p.size : p.size * 0.5, background: p.color, borderRadius: p.round ? '50%' : 3 }}
          initial={{ y: -40, opacity: 1, rotate: 0, x: 0 }}
          animate={{ y: '105vh', rotate: p.rot, x: p.drift, opacity: [1, 1, 0.9] }}
          transition={{ duration: p.dur, delay: p.delay, ease: 'easeIn', repeat: 1, repeatDelay: 0.4 }}
        />
      ))}
    </div>
  );
}

/** Funkelsterne rund um ein Element. */
export function Sparkles({ count = 8, color = '#FFD34D' }: { count?: number; color?: string }) {
  const spots = useMemo(() => Array.from({ length: count }, (_, i) => ({ a: (i / count) * Math.PI * 2 + Math.random() * 0.5, r: 38 + Math.random() * 14, s: 14 + Math.random() * 14, d: Math.random() * 1.6 })), [count]);
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      {spots.map((p, i) => (
        <svg key={i} viewBox="-10 -10 20 20" width={p.s} height={p.s} className="twinkle absolute" style={{ left: `${50 + Math.cos(p.a) * p.r}%`, top: `${50 + Math.sin(p.a) * p.r}%`, animationDelay: `${p.d}s` }}>
          <path d="M0-9C1-3 3-1 9 0C3 1 1 3 0 9C-1 3-3 1-9 0C-3-1-1-3 0-9Z" fill={i % 3 === 0 ? '#fff' : color} stroke="#1D2B5F" strokeWidth={1.4} strokeLinejoin="round" />
        </svg>
      ))}
    </div>
  );
}
