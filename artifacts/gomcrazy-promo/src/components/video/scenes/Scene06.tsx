import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useSceneTimer } from '@/lib/video';

const VERBS = ['보고', '기억하고', '반응하고'];

export function Scene06() {
  const [step, setStep] = useState(0);
  useSceneTimer([
    { time: 400, callback: () => setStep(1) },
    { time: 800, callback: () => setStep(2) },
    { time: 1300, callback: () => setStep(3) },
    { time: 2150, callback: () => setStep(4) },
    { time: 3100, callback: () => setStep(5) },
    { time: 4600, callback: () => setStep(6) },
  ]);

  return (
    <motion.section className="film-scene scene-six" initial={{ opacity: 1 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.22 } }}>
      <motion.div className="s6-bracket" initial={{ scaleY: 0 }} animate={{ scaleY: step >= 3 ? 1 : 0 }} transition={{ duration: 0.32 }} />
      <div className="s6-words film-display">
        <AnimatePresence mode="sync">
          {step < 3 && <motion.span key={step} className="s6-word" initial={{ opacity: 0, scale: 1.2 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.76, transition: { duration: 0.14 } }} transition={{ duration: 0.23 }}>{VERBS[step]}</motion.span>}
        </AnimatePresence>
      </div>
      <motion.h1 className="s6-brand film-display" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: step >= 3 ? 1 : 0, scale: step >= 3 ? 1 : 0.9 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
        gomcrazy<span className="s6-brand-dot" />lol
      </motion.h1>
      <motion.p className="s6-sub" initial={{ opacity: 0, y: 8 }} animate={{ opacity: step >= 4 ? 0.9 : 0, y: step >= 4 ? 0 : 8 }}>짧게 집중하고, 기록으로 확인하세요.</motion.p>
      <motion.p className="s6-footer film-mono" initial={{ opacity: 0 }} animate={{ opacity: step >= 5 ? 0.68 : 0 }}>타자 연습&nbsp; · &nbsp;기억력 카드&nbsp; · &nbsp;반응속도 테스트</motion.p>
      <motion.span className="absolute left-[86%] top-[19%] h-[16vmin] w-[.7vmin] origin-center bg-[#171a18]" initial={{ opacity: 0, scaleY: 0.35 }} animate={{ opacity: step >= 6 ? 1 : 0, scaleY: step >= 6 ? 1 : 0.35 }} transition={{ duration: 0.19 }} />
      <motion.div className="absolute inset-x-0 bottom-0 h-[.4vmin] bg-[#171a18]" initial={{ scaleX: 0, transformOrigin: 'left' }} animate={{ scaleX: step >= 5 ? 1 : 0 }} transition={{ duration: 0.48 }} />
    </motion.section>
  );
}
