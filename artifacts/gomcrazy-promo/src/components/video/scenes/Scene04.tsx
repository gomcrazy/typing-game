import { useState } from 'react';
import { motion } from 'framer-motion';
import { useSceneTimer } from '@/lib/video';

export function Scene04() {
  const [go, setGo] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [filled, setFilled] = useState(0);
  useSceneTimer([
    { time: 900, callback: () => setGo(true) },
    { time: 1350, callback: () => setShowResult(true) },
    { time: 1900, callback: () => setFilled(2) },
    { time: 2300, callback: () => setFilled(5) },
  ]);

  return (
    <motion.section className="film-scene scene-four" initial={{ opacity: 1 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 1.04, transition: { duration: 0.23 } }}>
      <motion.p className="s4-label film-eyebrow" initial={{ opacity: 0 }} animate={{ opacity: 0.85 }}>반응속도 테스트</motion.p>
      <motion.div className="s4-ring" initial={{ scale: 0.78, opacity: 0.8 }} animate={{ scale: 1, opacity: 1, borderColor: go ? '#c7f36a' : '#ed5968' }} transition={{ duration: 0.58, ease: [0.22, 1, 0.36, 1] }}>
        <motion.div className={`s4-disc${go ? ' go' : ''}`} animate={{ scale: go ? [1, 1.045, 1] : 1 }} transition={{ duration: 0.32 }}>
          {go ? <>지금<br />누르세요</> : <>초록 신호를<br />기다리세요</>}
        </motion.div>
      </motion.div>
      <motion.div className="s4-metric" initial={{ opacity: 0, y: -8 }} animate={{ opacity: showResult ? 0.95 : 0, y: showResult ? 0 : -8 }}>REFLEX / 05</motion.div>
      <div className="s4-segments">
        {['01', '02', '03', '04', '05'].map((round, index) => (
          <motion.div key={round} className={`s4-segment${index < filled ? ' on' : ''}`} initial={{ x: -14, opacity: 0 }} animate={{ x: 0, opacity: 1, transition: { delay: index * 0.075 } }}>
            {round}<span style={{ marginLeft: 'auto', marginRight: '1.2vmin' }}>{index < filled ? '—' : '·'}</span>
          </motion.div>
        ))}
      </div>
      <motion.div className="absolute right-[13%] top-[33%] film-display" style={{ fontSize: '7vmin', color: '#c7f36a' }} initial={{ opacity: 0, scale: 1.25 }} animate={{ opacity: showResult ? 1 : 0, scale: showResult ? 1 : 1.25 }} transition={{ duration: 0.23 }}>187<span style={{ fontSize: '.4em', marginLeft: '.15em' }}>ms</span></motion.div>
      <motion.p className="s4-caption film-caption" initial={{ opacity: 0, y: 10 }} animate={{ opacity: filled === 5 ? 0.9 : 0, y: filled === 5 ? 0 : 10 }}>5회 평균으로, 나의 반응을.</motion.p>
      <motion.div className="absolute left-[11%] top-[28%] w-[18vmin] h-[18vmin] rounded-full border border-[#ed5968]/50" initial={{ scale: 0.35, opacity: 0 }} animate={{ scale: filled === 5 ? 1.65 : 0.35, opacity: filled === 5 ? 0.35 : 0 }} transition={{ duration: 0.6 }} />
    </motion.section>
  );
}
