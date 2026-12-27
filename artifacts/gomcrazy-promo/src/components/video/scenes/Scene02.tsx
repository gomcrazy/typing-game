import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useSceneTimer } from '@/lib/video';

const WORDS = ['시작을 눌러주세요', 'keyboard', '알고리즘', '집중력'];

export function Scene02() {
  const [step, setStep] = useState(0);
  useSceneTimer([
    { time: 450, callback: () => setStep(1) },
    { time: 1100, callback: () => setStep(2) },
    { time: 1800, callback: () => setStep(3) },
    { time: 2500, callback: () => setStep(4) },
    { time: 3150, callback: () => setStep(5) },
  ]);

  return (
    <motion.section className="film-scene scene-two" initial={{ opacity: 1 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 1.04, transition: { duration: 0.22 } }}>
      <div className="film-grid-glint" />
      <motion.p className="s2-topline film-eyebrow" initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }}>GOMCRAZY.LOL&nbsp; / &nbsp;WORD PRACTICE</motion.p>
      <motion.div className="s2-ui" initial={{ opacity: 0.6, scale: 1.11, x: 25, rotateY: 12 }} animate={{ opacity: 1, scale: 1, x: 0, rotateY: 5 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}>
        <div className="s2-title film-display">타자 연습</div>
        <div className="s2-score-row">
          <div className="s2-stat"><span className="s2-stat-label">남은 시간</span><span className="s2-stat-value">{step >= 5 ? '59' : '60'}</span></div>
          <div className="s2-stat"><span className="s2-stat-label">현재 점수</span><span className="s2-stat-value">{step >= 4 ? '01' : '00'}</span></div>
          <div className="s2-stat"><span className="s2-stat-label">최고 점수</span><span className="s2-stat-value">00</span></div>
        </div>
        <div className="s2-wordbox">
          <AnimatePresence mode="sync">
            <motion.span key={step} initial={{ opacity: 0, y: 10, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -9, scale: 1.04, transition: { duration: 0.12 } }} transition={{ duration: 0.21 }}>{WORDS[Math.min(step, 3)]}</motion.span>
          </AnimatePresence>
        </div>
        <div className="s2-input"><span>입력하고 Enter&nbsp;</span><i className="s2-caret" /></div>
      </motion.div>
      <motion.h2 className="s2-headline film-display" initial={{ opacity: 0, scale: 1.2, x: 14 }} animate={{ opacity: 1, scale: 1, x: 0 }} transition={{ duration: 0.45 }}>입력.</motion.h2>
      <motion.p className="s2-caption film-caption" initial={{ opacity: 0, y: 12 }} animate={{ opacity: step >= 4 ? 0.84 : 0, y: step >= 4 ? 0 : 12 }}>60초 안에, 나의 기록을.</motion.p>
      <motion.div className="absolute bottom-[8%] left-[7%] h-[.25vmin] bg-[#c7f36a]" initial={{ width: '23vmin' }} animate={{ width: step >= 5 ? '52vmin' : '23vmin' }} transition={{ duration: 0.48 }} />
    </motion.section>
  );
}
