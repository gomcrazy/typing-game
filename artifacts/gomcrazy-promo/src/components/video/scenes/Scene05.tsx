import { useState } from 'react';
import { motion } from 'framer-motion';
import { useSceneTimer } from '@/lib/video';

export function Scene05() {
  const [phase, setPhase] = useState(0);
  useSceneTimer([
    { time: 250, callback: () => setPhase(1) },
    { time: 900, callback: () => setPhase(2) },
    { time: 1900, callback: () => setPhase(3) },
    { time: 2450, callback: () => setPhase(4) },
    { time: 3100, callback: () => setPhase(5) },
  ]);

  return (
    <motion.section className="film-scene scene-five" initial={{ opacity: 1 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 1.035, transition: { duration: 0.24 } }}>
      <motion.h2 className="s5-title film-display" initial={{ opacity: 0.72, y: -4 }} animate={{ opacity: 1, y: 0 }}>세 가지 플레이</motion.h2>
      <motion.div className="s5-panel s5-typing" initial={{ opacity: 0.72, x: -25, y: 20, rotate: -8, scale: 0.9 }} animate={{ opacity: 1, x: phase >= 3 ? 18 : 0, y: phase >= 3 ? -13 : 0, rotate: phase >= 3 ? -1 : -4, scale: phase >= 3 ? 0.96 : 1 }} transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}>
        <h3 className="s5-panel-title film-display">타자 연습</h3><div className="s5-word">알고리즘<span className="s2-caret" /></div><p className="s5-panel-desc">60초 집중</p>
      </motion.div>
      <motion.div className="s5-panel s5-memory" initial={{ opacity: 0.72, x: 30, y: 18, rotate: 9, scale: 0.82 }} animate={{ opacity: 1, x: phase >= 3 ? -18 : 0, y: phase >= 3 ? 12 : 0, rotate: phase >= 3 ? 1 : 4, scale: 1 }} transition={{ duration: 0.8, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}>
        <h3 className="s5-panel-title film-display" style={{ color: '#b6a4ff' }}>기억력 카드</h3><div className="s5-mini-grid">{Array.from({ length: 12 }, (_, i) => <motion.i key={i} animate={phase >= 2 && (i === 2 || i === 9) ? { rotateY: 180, backgroundColor: '#51486c' } : { rotateY: 0 }} transition={{ duration: 0.32 }} />)}</div><p className="s5-panel-desc">짝을 맞춰요</p>
      </motion.div>
      <motion.div className="s5-panel s5-reflex" initial={{ opacity: 0.76, scale: 0.58, rotate: 8 }} animate={{ opacity: 1, scale: phase >= 3 ? 0.96 : 1, rotate: phase >= 3 ? 0 : 2 }} transition={{ type: 'spring', stiffness: 210, damping: 20 }}>
        <h3 className="s5-panel-title film-display" style={{ color: '#ed5968', fontSize: '2.7vmin' }}>반응속도</h3><motion.div className="s5-orb" animate={{ backgroundColor: phase >= 2 ? '#c7f36a' : '#82323d', scale: phase >= 2 ? [1, 1.08, 1] : 1 }} transition={{ duration: 0.3 }} /><p className="s5-panel-desc">5회 측정</p>
      </motion.div>
      <motion.p className="s5-tagline film-caption" initial={{ opacity: 0, y: 12 }} animate={{ opacity: phase >= 4 ? 0.9 : 0, y: phase >= 4 ? 0 : 12 }}>짧게 집중하고, 기록으로 확인하세요.</motion.p>
      <motion.div className="s5-wordmark film-display" initial={{ opacity: 0, x: 14 }} animate={{ opacity: phase >= 5 ? 0.52 : 0, x: phase >= 5 ? 0 : 14 }}>gomcrazy.lol</motion.div>
      <motion.div className="absolute left-[7%] top-[77%] h-[.22vmin] bg-[#171a18]" initial={{ width: 0 }} animate={{ width: phase >= 4 ? '31vmin' : 0 }} transition={{ duration: 0.4 }} />
    </motion.section>
  );
}
