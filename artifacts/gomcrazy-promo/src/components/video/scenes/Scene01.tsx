import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useSceneTimer } from '@/lib/video';

export function Scene01() {
  const [beat, setBeat] = useState(0);
  useSceneTimer([
    { time: 350, callback: () => setBeat(1) },
    { time: 750, callback: () => setBeat(2) },
    { time: 1350, callback: () => setBeat(3) },
    { time: 2200, callback: () => setBeat(4) },
  ]);

  return (
    <motion.section className="film-scene scene-one" initial={{ opacity: 1 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 1.035, transition: { duration: 0.24 } }}>
      <div className="film-grid-glint" />
      <motion.div className="s1-ghost film-display" initial={{ opacity: 0 }} animate={{ opacity: beat >= 2 ? 0.85 : 0, x: beat >= 2 ? 0 : -24, transition: { duration: 0.3 } }}>gomcrazy.lol</motion.div>
      <AnimatePresence mode="sync">
        <motion.h1 key={beat >= 3 ? 'start' : 'focus'} className="s1-word film-display" initial={false} animate={{ opacity: 1, scale: 1, x: 0 }} exit={{ opacity: 0, x: -18, skewX: -8, transition: { duration: 0.16 } }} transition={{ duration: 0.32, ease: [0.2, 1, 0.3, 1] }}>
          {beat >= 3 ? '시작을' : '집중'}
          {beat < 3 && <span className="s1-period">.</span>}
        </motion.h1>
      </AnimatePresence>
      <motion.span className="s1-cursor" initial={{ scaleY: 0, opacity: 0 }} animate={{ scaleY: beat >= 1 ? 1 : 0, opacity: beat >= 1 ? 1 : 0 }} transition={{ type: 'spring', stiffness: 290, damping: 18 }} />
      <motion.p className="s1-meta film-eyebrow" initial={{ opacity: 0, y: 10 }} animate={{ opacity: beat >= 4 ? 0.76 : 0, y: beat >= 4 ? 0 : 10 }}>01 / WORDS</motion.p>
      <motion.div className="s1-lockup" initial={{ opacity: 0, y: 12 }} animate={{ opacity: beat >= 3 ? 1 : 0, y: beat >= 3 ? 0 : 12 }} transition={{ duration: 0.24 }}>눌러주세요</motion.div>
      <motion.div className="absolute left-[7%] top-[54%] h-[.22vmin] bg-[#c7f36a]" initial={{ width: 0 }} animate={{ width: beat >= 1 ? '27vmin' : 0 }} transition={{ duration: 0.34, ease: 'easeOut' }} />
    </motion.section>
  );
}
