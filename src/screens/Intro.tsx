import { AnimatePresence, motion } from 'framer-motion';
import { LINES } from '../data/lines';
import { useEffect, useState } from 'react';
import { INK, Star } from '../art/base';
import { CONFIG } from '../config';
import { Mixi } from '../art/Mixi';
import { sfx, unlockSound } from '../lib/sound';
import { speak, stopSpeaking } from '../lib/speech';
import { useStore } from '../lib/store';
import { Btn, Confetti, Sparkles, SpeakBtn } from '../ui/kit';

// Die Geschenksequenz: Geschenk antippen, Mixi springt heraus, die Widmung erscheint.

function GiftBox({ open }: { open: boolean }) {
  const s = { stroke: INK, strokeWidth: 5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
  return (
    <svg viewBox="0 0 260 260" width="100%" height="100%" style={{ overflow: 'visible' }} aria-hidden="true">
      <ellipse cx={130} cy={244} rx={96} ry={10} fill={INK} opacity={0.12} />
      {/* Schachtel */}
      <path d="M40 120H220V226C220 236 212 242 204 242H56C48 242 40 236 40 226Z" fill="#F2495C" {...s} />
      <path d="M176 120H220V226C220 236 212 242 204 242H176Z" fill="#BF2940" opacity={0.55} />
      <rect x={112} y={120} width={36} height={122} fill="#FFB52E" {...s} />
      <path d="M56 140V214" stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={0.45} />
      {[[74, 170], [196, 196], [84, 216]].map(([x, y], i) => (
        <Star key={i} x={x} y={y} r={9} fill="#FFE27A" sw={2.5} />
      ))}
      {/* Deckel mit Schleife */}
      <motion.g
        animate={open ? { y: -210, x: 150, rotate: 55, opacity: 0 } : { y: 0, x: 0, rotate: 0, opacity: 1 }}
        transition={open ? { duration: 0.9, ease: [0.2, 0.7, 0.3, 1] } : { duration: 0.2 }}
        style={{ transformOrigin: '130px 100px' }}
      >
        <path d="M130 82C108 44 70 48 78 70C84 86 110 84 130 82Z" fill="#FFB52E" {...s} />
        <path d="M130 82C152 44 190 48 182 70C176 86 150 84 130 82Z" fill="#FFB52E" {...s} />
        <rect x={26} y={84} width={208} height={42} rx={12} fill="#FF6B7A" {...s} />
        <path d="M196 84H222C230 84 234 90 234 96V114C234 120 230 126 222 126H196Z" fill="#BF2940" opacity={0.5} />
        <rect x={110} y={84} width={40} height={42} fill="#FFB52E" {...s} />
        <circle cx={130} cy={82} r={13} fill="#FFD34D" {...s} />
        <path d="M42 98H96" stroke="#fff" strokeWidth={7} strokeLinecap="round" opacity={0.5} />
      </motion.g>
    </svg>
  );
}

type Stage = 'gift' | 'pop' | 'card' | 'name';

export function Intro({ onDone }: { onDone: () => void }) {
  const settings = useStore((s) => s.settings);
  const setSettings = useStore((s) => s.setSettings);
  const [stage, setStage] = useState<Stage>('gift');
  const [name, setName] = useState('');
  const child = settings.childName.trim();
  const dedication = settings.dedication.trim();
  const fullText = `${dedication} ${settings.signature}`;

  useEffect(() => {
    if (stage !== 'pop') return;
    const t = window.setTimeout(() => setStage('card'), 2100);
    return () => window.clearTimeout(t);
  }, [stage]);

  useEffect(() => {
    if (stage === 'card' && settings.autoRead && settings.speech) {
      const t = window.setTimeout(() => speak(`${LINES.introHello(child)} ${fullText}`, { alt: `${LINES.introHello('')} ${fullText}` }), 600);
      return () => window.clearTimeout(t);
    }
    if (stage === 'name' && settings.autoRead && settings.speech) speak(LINES.askName);
  }, [stage]); // eslint-disable-line react-hooks/exhaustive-deps

  const finish = (withName?: string) => {
    stopSpeaking();
    setSettings({ introSeen: true, ...(withName ? { childName: withName } : {}) });
    sfx.success();
    onDone();
  };

  return (
    <motion.div
      className="paper fixed inset-0 z-[70] flex flex-col items-center justify-center overflow-hidden px-6 text-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.05 }}
      transition={{ duration: 0.4 }}
    >
      {(stage === 'pop' || stage === 'card') && <Confetti count={60} />}

      <AnimatePresence mode="wait">
        {(stage === 'gift' || stage === 'pop') && (
          <motion.div key="gift" className="flex w-full flex-col items-center" exit={{ opacity: 0, scale: 0.8, y: 40 }} transition={{ duration: 0.35 }}>
            <motion.h1 className="m-0 text-4xl font-semibold leading-tight sm:text-5xl" initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }}>
              {stage === 'pop' ? 'Überraschung!' : child ? `Ein Geschenk für ${child}!` : 'Ein Geschenk für dich!'}
            </motion.h1>
            <div className="relative mt-4 h-[min(52vh,340px)] w-[min(52vh,340px)]">
              <Sparkles count={stage === 'pop' ? 14 : 7} />
              {/* Mixi springt heraus */}
              <motion.div
                className="absolute left-1/2 top-[38%] w-[58%]"
                initial={{ x: '-50%', y: '40%', scale: 0.4, opacity: 0 }}
                animate={stage === 'pop' ? { x: '-50%', y: '-78%', scale: 1, opacity: 1 } : { x: '-50%', y: '40%', scale: 0.4, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 170, damping: 11, delay: 0.25 }}
              >
                <Mixi size="100%" mood="cheer" />
              </motion.div>
              <motion.button
                type="button"
                aria-label="Geschenk öffnen"
                className="absolute inset-0 border-0 bg-transparent p-0"
                animate={stage === 'gift' ? { rotate: [0, -3, 3, -2, 2, 0], scale: [1, 1.03, 1] } : { rotate: 0, scale: 1 }}
                transition={{ duration: 1.6, repeat: stage === 'gift' ? Infinity : 0, repeatDelay: 0.8 }}
                whileTap={{ scale: 0.94 }}
                onClick={() => {
                  if (stage !== 'gift') return;
                  unlockSound();
                  sfx.open();
                  window.setTimeout(() => sfx.fanfare(), 250);
                  setStage('pop');
                }}
              >
                <GiftBox open={stage === 'pop'} />
              </motion.button>
            </div>
            {stage === 'gift' && (
              <motion.p className="mt-5 text-2xl font-semibold text-berry" animate={{ scale: [1, 1.08, 1] }} transition={{ duration: 1.2, repeat: Infinity }}>
                Tippe auf das Geschenk!
              </motion.p>
            )}
          </motion.div>
        )}

        {stage === 'card' && (
          <motion.div key="card" className="flex w-full max-w-lg flex-col items-center" initial={{ opacity: 0, y: 60, rotate: -4 }} animate={{ opacity: 1, y: 0, rotate: 0 }} exit={{ opacity: 0, y: -30 }} transition={{ type: 'spring', stiffness: 160, damping: 16 }}>
            <div className="relative w-full rounded-[2rem] bg-white px-6 pb-7 pt-8 shadow-[0_8px_0_#ecd7a8,0_30px_40px_-20px_rgba(29,43,95,0.5)]" style={{ transform: 'rotate(-1.5deg)' }}>
              <div className="tape" style={{ background: '#19B5AE' }} />
              <div className="absolute -right-3 -top-10 w-24 sm:w-28">
                <Mixi size="100%" mood="wink" waving />
              </div>
              {child && <p className="font-hand m-0 text-left text-3xl text-berry">Lieber {child},</p>}
              <p className="font-hand m-0 mt-1 whitespace-pre-line text-left text-[2rem] leading-[1.15] text-ink sm:text-[2.4rem]">{dedication}</p>
              {CONFIG.sticker ? (
                <div className="mt-2 flex items-end justify-between gap-2">
                  <motion.img
                    src={CONFIG.sticker}
                    alt={CONFIG.stickerAlt}
                    className="-mb-4 -ml-4 w-32 shrink-0 select-none drop-shadow-[0_6px_6px_rgba(29,43,95,0.25)] sm:w-40"
                    draggable={false}
                    initial={{ scale: 0, rotate: -40 }}
                    animate={{ scale: 1, rotate: -7 }}
                    transition={{ type: 'spring', stiffness: 220, damping: 11, delay: 0.9 }}
                  />
                  <p className="font-hand m-0 mb-2 text-right text-3xl text-teal-dark">{settings.signature}</p>
                </div>
              ) : (
                <>
                  <p className="font-hand m-0 mt-4 text-right text-3xl text-teal-dark">{settings.signature}</p>
                  <svg viewBox="0 0 60 50" width={44} className="absolute bottom-5 left-6" aria-hidden="true">
                    <path d="M30 46S6 32 6 16A12 12 0 0 1 30 12A12 12 0 0 1 54 16C54 32 30 46 30 46Z" fill="#F2495C" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
                  </svg>
                </>
              )}
            </div>
            <div className="mt-7 flex items-center gap-3">
              <SpeakBtn text={fullText} />
              <Btn size="lg" color="mango" shine onClick={() => (child ? finish() : setStage('name'))}>
                Weiter
              </Btn>
            </div>
          </motion.div>
        )}

        {stage === 'name' && (
          <motion.div key="name" className="flex w-full max-w-md flex-col items-center" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <Mixi size={150} mood="happy" waving />
            <h2 className="m-0 mt-2 text-4xl font-semibold">Wie heißt du?</h2>
            <form
              className="mt-5 flex w-full flex-col items-center gap-5"
              onSubmit={(e) => {
                e.preventDefault();
                finish(name.trim() || undefined);
              }}
            >
              <input
                id="intro-name"
                value={name}
                onChange={(e) => setName(e.target.value.slice(0, 24))}
                autoComplete="off"
                autoCapitalize="words"
                placeholder="Dein Name"
                aria-label="Dein Name"
                className="w-full rounded-full border-4 border-ink bg-white px-6 py-4 text-center text-3xl font-semibold text-ink outline-none placeholder:text-ink-faint focus:border-teal"
              />
              <Btn size="lg" color="mango" type="submit" shine>
                {name.trim() ? 'Los geht’s!' : 'Später'}
              </Btn>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
