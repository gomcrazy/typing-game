import { useState } from 'react';
import { motion } from 'framer-motion';
import { useSceneTimer } from '@/lib/video';

const SHAPES = ['circle', 'square', 'arc', 'square', 'circle', 'arc', 'circle', 'square', 'arc', 'circle', 'square', 'arc', 'square', 'arc', 'circle', 'square'];

export function Scene03() {
  const [phase, setPhase] = useState(0);
  useSceneTimer([
    { time: 450, callback: () => setPhase(1) },
    { time: 1050, callback: () => setPhase(2) },
    { time: 1650, callback: () => setPhase(3) },
    { time: 2150, callback: () => setPhase(4) },
    { time: 2500, callback: () => setPhase(5) },
    { time: 3000, callback: () => setPhase(6) },
    { time: 3450, callback: () => setPhase(7) },
  ]);

  return (
    <motion.section className="film-scene scene-three" initial={{ opacity: 1 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 1.05, transition: { duration: 0.22 } }}>
      <motion.h2 className="s3-title film-display" initial={{ opacity: 0, x: -18 }} animate={{ opacity: 1, x: 0 }}>기억력 카드</motion.h2>
      <motion.p className="s3-hint film-eyebrow" initial={{ opacity: 0 }} animate={{ opacity: 0.8 }}>3초 동안 기억하기</motion.p>
      <motion.div className="s3-board" initial={{ opacity: 0.3, scale: 0.82, rotateZ: 7 }} animate={{ opacity: 1, scale: 1, rotateZ: 2 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}>
        {SHAPES.map((shape, index) => {
          const visible = phase < 4 || ((index === 1 || index === 14) && phase >= 5);
          const matched = (index === 1 || index === 14) && phase >= 5;
          return (
            <motion.div key={index} className={`s3-card${visible ? ' open' : ''}${matched ? ' match' : ''}`} animate={{ rotateY: phase === 4 && (index === 1 || index === 14) ? 180 : 0, scale: matched ? 1.035 : 1 }} transition={{ duration: 0.28, delay: phase === 4 ? (index % 4) * 0.025 : 0 }}>
              {visible && <span className={`s3-shape ${shape}`} />}
            </motion.div>
          );
        })}
      </motion.div>
      <motion.div className="s3-count film-display" key={Math.max(0, 3 - phase)} animate={{ opacity: phase >= 1 && phase < 4 ? 1 : 0, scale: phase === 3 ? 0.72 : 1 }} transition={{ duration: 0.25 }}>
        {phase === 1 ? '3' : phase === 2 ? '2' : phase === 3 ? '1' : '3'}
      </motion.div>
      <motion.p className="s3-count-label film-eyebrow" initial={{ opacity: 0 }} animate={{ opacity: phase >= 1 && phase < 4 ? 0.72 : 0 }}>남은 시간</motion.p>
      <motion.p className="s3-footer film-display" initial={{ opacity: 0, y: 10 }} animate={{ opacity: phase >= 6 ? 1 : 0, y: phase >= 6 ? 0 : 10 }}>짝을 찾았어요</motion.p>
      <motion.p className="s3-caption" initial={{ opacity: 0, y: 9 }} animate={{ opacity: phase >= 7 ? 1 : 0, y: phase >= 7 ? 0 : 9 }}>더 적은 시도로 완성할수록 높은 순위</motion.p>
      <motion.div className="absolute left-[8%] top-[29%] h-[.2vmin] bg-[#9b84ff]" initial={{ width: 0 }} animate={{ width: phase >= 6 ? '21vmin' : 0 }} transition={{ duration: 0.38 }} />
    </motion.section>
  );
}
