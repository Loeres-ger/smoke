import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { formatOdds, rarityTier } from '@/lib/rarity';
import { packImages, PACK_GLOW } from './packs';
import StubIcon from './StubIcon';

// Opening sequence: the pack shakes while the draw runs, the lid opens, a
// cigarette is pulled out, turns sideways and unrolls into a sheet of paper
// that shows the drawn title and its odds.
const STEPS = ['shake', 'open', 'pull', 'turn', 'unroll', 'reveal'];
const STEP_MS = { open: 450, pull: 850, turn: 650, unroll: 950 };
const MIN_SHAKE_MS = 900;
const SHEET_HEIGHT = 330;

export default function PackOpening({ pack, result, onClose, onAgain, canAgain }) {
  const reduceMotion = useReducedMotion();
  const [step, setStep] = useState(reduceMotion ? 'reveal' : 'shake');
  const [shakeDone, setShakeDone] = useState(false);
  const images = packImages(pack.case_color);
  const tier = result ? rarityTier(result.item.rarity) : null;

  useEffect(() => {
    const timer = setTimeout(() => setShakeDone(true), MIN_SHAKE_MS);
    return () => clearTimeout(timer);
  }, []);

  // Advance through the steps; the first one waits for the draw result.
  useEffect(() => {
    if (step === 'reveal') return;
    if (step === 'shake') {
      if (result && shakeDone) setStep('open');
      return;
    }
    const timer = setTimeout(() => setStep(STEPS[STEPS.indexOf(step) + 1]), STEP_MS[step]);
    return () => clearTimeout(timer);
  }, [step, result, shakeDone]);

  useEffect(() => {
    if (step !== 'reveal' || !tier?.confetti || reduceMotion) return;
    confetti({ particleCount: 140, spread: 80, startVelocity: 38, origin: { y: 0.45 }, colors: tier.confetti, zIndex: 3100 });
  }, [step, tier, reduceMotion]);

  const at = (name) => STEPS.indexOf(step) >= STEPS.indexOf(name);

  return (
    <div className="fixed inset-0 z-[3000] flex flex-col items-center justify-center overflow-hidden p-6">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-md" />
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl transition-colors duration-700"
        style={{ background: at('unroll') && tier ? `${tier.color}55` : PACK_GLOW[pack.case_color] || PACK_GLOW.blue }}
      />

      <div className="relative h-[380px] w-[300px]">
        {/* The pack: shakes, opens, then drops away once the cigarette is out. */}
        <motion.div
          className="absolute inset-x-0 top-6 z-10 mx-auto h-[340px] w-[272px]"
          animate={
            at('turn') ? { y: 260, opacity: 0, scale: 0.9 }
            : step === 'shake' ? { rotate: [0, -4, 4, -3, 3, 0], y: [0, -6, 0] }
            : { rotate: 0, y: 0 }
          }
          transition={
            at('turn') ? { duration: 0.6, ease: 'easeIn' }
            : step === 'shake' ? { duration: 0.55, repeat: Infinity, repeatDelay: 0.15 }
            : { type: 'spring', stiffness: 300, damping: 18 }
          }
        >
          <img src={images.closed} alt="" draggable={false}
            className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-150 ${at('open') ? 'opacity-0' : 'opacity-100'}`} />
          <img src={images.open} alt="" draggable={false}
            className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-150 ${at('open') ? 'opacity-100' : 'opacity-0'}`} />
        </motion.div>

        {/* The cigarette, later the sheet. Behind the pack until it is pulled out. */}
        {!reduceMotion && at('pull') && !at('reveal') && (
          <motion.div
            className="absolute left-1/2 top-1/2"
            style={{ zIndex: at('turn') ? 20 : 5, marginLeft: -140, marginTop: -13 }}
            initial={{ rotate: -90, scale: 0.42, x: -4, y: -40 }}
            animate={
              at('turn') ? { rotate: 0, scale: 1, x: 0, y: -SHEET_HEIGHT / 2 + 13 }
              : { rotate: -90, scale: 0.42, x: -4, y: -190 }
            }
            transition={{ duration: at('turn') ? 0.6 : 0.8, ease: [0.22, 1, 0.36, 1] }}
          >
            <Paper height={at('unroll') ? SHEET_HEIGHT : 26} rolled={!at('unroll')} />
          </motion.div>
        )}

        {/* The finished sheet with the drawn title. */}
        <AnimatePresence>
          {at('reveal') && result && (
            <motion.div
              className="absolute left-1/2 top-1/2 z-30"
              style={{ marginLeft: -140, marginTop: -SHEET_HEIGHT / 2 }}
              initial={reduceMotion ? { opacity: 0 } : { opacity: 1 }}
              animate={{ opacity: 1 }}
            >
              <Paper height={SHEET_HEIGHT} rolled={false}>
                <RevealContent item={result.item} tier={tier} />
              </Paper>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {at('reveal') && (
          <motion.div
            className="relative z-40 mt-4 flex w-full max-w-[300px] gap-3"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
          >
            <button onClick={onClose}
              className="h-12 flex-1 rounded-full bg-white/10 font-medium text-white transition-colors hover:bg-white/15 active:scale-[0.98]">
              Weiter
            </button>
            {canAgain && (
              <button onClick={onAgain}
                className="flex h-12 flex-1 items-center justify-center gap-1.5 rounded-full bg-primary font-semibold text-primary-foreground shadow-lg shadow-primary/30 transition-transform active:scale-[0.98]">
                Nochmal · {pack.price} <StubIcon className="h-4 w-4" />
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {step === 'shake' && (
        <p className="relative z-40 mt-2 animate-pulse text-sm text-white/60">Schachtel wird geöffnet…</p>
      )}
    </div>
  );
}

// Cigarette paper. Rolled up it is a cigarette (cork filter on the right);
// unrolled it grows into a sheet, with the paper roll moving down its edge.
function Paper({ height, rolled, children }) {
  return (
    <motion.div
      className="kr-paper relative w-[280px] overflow-hidden rounded-[13px] shadow-2xl"
      initial={false}
      animate={{ height, borderRadius: rolled ? 13 : 6 }}
      transition={{ duration: 0.9, ease: [0.65, 0, 0.35, 1] }}
    >
      <motion.div
        className="kr-cork absolute inset-y-0 right-0 w-[70px]"
        initial={false}
        animate={{ opacity: rolled ? 1 : 0 }}
        transition={{ duration: 0.3 }}
      />
      <motion.div
        className="kr-ember absolute inset-y-0 left-0 w-[10px]"
        initial={false}
        animate={{ opacity: rolled ? 1 : 0 }}
        transition={{ duration: 0.3 }}
      />
      {/* The roll that runs down while the sheet opens up. */}
      <motion.div
        className="kr-paper-roll absolute inset-x-0 bottom-0 h-[26px]"
        initial={false}
        animate={{ opacity: rolled || height < 300 ? 1 : 0 }}
        transition={{ duration: 0.25, delay: rolled ? 0 : 0.75 }}
      />
      {children}
    </motion.div>
  );
}

function RevealContent({ item, tier }) {
  return (
    <motion.div
      className="flex h-full flex-col items-center px-6 pb-6 pt-7 text-center"
      initial="hidden"
      animate="show"
      variants={{ show: { transition: { staggerChildren: 0.08 } } }}
    >
      {[
        <span key="tier" className="rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-white"
          style={{ background: tier.color }}>
          {tier.label}
        </span>,
        <div key="icon" className="mt-4 text-[56px] leading-none drop-shadow-sm">{item.icon || '🎖️'}</div>,
        <h3 key="name" className="mt-3 font-serif text-[22px] font-bold leading-tight text-stone-900">{item.name}</h3>,
        <p key="odds" className="mt-2 font-mono text-sm font-bold" style={{ color: tier.color }}>
          {formatOdds(item)}
        </p>,
        item.description
          ? <p key="desc" className="mt-3 font-serif text-[13px] italic leading-snug text-stone-500">„{item.description}“</p>
          : null,
        <span key="dup" className={`rounded-full px-3 py-1 text-xs font-semibold ${
          item.duplicate ? 'bg-stone-200 text-stone-600' : 'bg-emerald-100 text-emerald-700'}`}>
          {item.duplicate ? 'Duplikat · perfekt zum Tauschen' : 'Neu in deinem Inventar'}
        </span>,
      ].filter(Boolean).map((child) => (
        <motion.div key={child.key} className={child.key === 'dup' ? 'mt-auto' : undefined}
          variants={{ hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } }}>
          {child}
        </motion.div>
      ))}
    </motion.div>
  );
}
