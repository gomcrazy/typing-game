import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { ChevronDown, ChevronUp, Pause, Play, Repeat, Volume2, VolumeX } from 'lucide-react';
import { SCENE_DURATIONS } from './VideoTemplate';
import VideoTemplate from './VideoTemplate';
import { useSceneControls } from './useSceneControls';

const SCENE_DETAILS: Record<string, { title: string; filePath: string }> = {
  hook: { title: '집중', filePath: 'src/components/video/scenes/Scene01.tsx' },
  typing: { title: '타자 연습', filePath: 'src/components/video/scenes/Scene02.tsx' },
  memory: { title: '기억력 카드', filePath: 'src/components/video/scenes/Scene03.tsx' },
  reflex: { title: '반응속도 테스트', filePath: 'src/components/video/scenes/Scene04.tsx' },
  arcade: { title: '세 가지 플레이', filePath: 'src/components/video/scenes/Scene05.tsx' },
  finale: { title: 'gomcrazy.lol', filePath: 'src/components/video/scenes/Scene06.tsx' },
};
const PROGRESS_TICK_MS = 60;

function announceSceneSelection(index: number, sceneKeys: string[]) {
  const key = sceneKeys[index];
  const details = SCENE_DETAILS[key];
  if (!details?.filePath) return;
  window.parent.postMessage({
    type: 'REPLIT_VIDEO_SCENE_SELECTED',
    payload: { sceneIndex: index, sceneCount: sceneKeys.length, sceneTitle: details.title || key, filePath: details.filePath, lineNumber: 1 },
  }, '*');
}

function formatPlaybackTime(durationMs: number) {
  const seconds = Math.max(0, Math.floor(durationMs / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

function PlaybackStatus({
  sceneKeys, activeIndex, activeDuration, activeStartTime, totalDuration, tick, paused, onJumpTo,
}: {
  sceneKeys: string[];
  activeIndex: number;
  activeDuration: number;
  activeStartTime: number;
  totalDuration: number;
  tick: number;
  paused: boolean;
  onJumpTo: (index: number) => void;
}) {
  const [elapsed, setElapsed] = useState(0);
  const elapsedBaseRef = useRef(0);
  useEffect(() => {
    setElapsed(0);
    elapsedBaseRef.current = 0;
  }, [tick]);
  useEffect(() => {
    if (paused) return;
    const start = performance.now();
    const id = window.setInterval(() => setElapsed(elapsedBaseRef.current + performance.now() - start), PROGRESS_TICK_MS);
    return () => {
      window.clearInterval(id);
      elapsedBaseRef.current += performance.now() - start;
    };
  }, [tick, paused]);

  const progress = activeDuration ? Math.min(1, elapsed / activeDuration) : 0;
  const totalElapsed = Math.min(totalDuration, activeStartTime + Math.min(elapsed, activeDuration));
  return (
    <>
      <div className="controls-progress">
        {sceneKeys.map((key, index) => (
          <button key={key} onClick={() => onJumpTo(index)} aria-label={`Jump to scene ${index + 1}`} aria-current={index === activeIndex ? 'true' : undefined} className="controls-segment">
            <span style={{ width: `${index === activeIndex ? progress * 100 : index < activeIndex ? 100 : 0}%` }} />
          </button>
        ))}
      </div>
      <span className="controls-count">{activeIndex + 1}/{sceneKeys.length}</span>
      <span className="controls-time" role="timer">{formatPlaybackTime(totalElapsed)} / {formatPlaybackTime(totalDuration)}</span>
    </>
  );
}

function ControlBar({
  visible, collapsed, locked, paused, muted, sceneKeys, activeIndex, activeDuration,
  activeStartTime, totalDuration, tick, onTogglePause, onToggleLock, onToggleMute,
  onJumpTo, onToggleCollapsed,
}: {
  visible: boolean; collapsed: boolean; locked: boolean; paused: boolean; muted: boolean;
  sceneKeys: string[]; activeIndex: number; activeDuration: number; activeStartTime: number;
  totalDuration: number; tick: number; onTogglePause: () => void; onToggleLock: () => void;
  onToggleMute: () => void; onJumpTo: (index: number) => void; onToggleCollapsed: () => void;
}) {
  return (
    <div className={`controls-bar${visible ? ' is-visible' : ''}`} aria-hidden={!visible}>
      <button onClick={onTogglePause} className="controls-icon" title={paused ? 'Play' : 'Pause'} aria-label={paused ? 'Play' : 'Pause'}>{paused ? <Play /> : <Pause />}</button>
      <button onClick={onToggleLock} className={`controls-icon${locked ? ' is-active' : ''}`} title="Loop current scene" aria-label="Loop current scene" aria-pressed={locked}><Repeat /></button>
      <button onClick={onToggleMute} className="controls-icon" title={muted ? 'Unmute' : 'Mute'} aria-label={muted ? 'Unmute audio' : 'Mute audio'}>{muted ? <VolumeX /> : <Volume2 />}</button>
      <div className="controls-divider" />
      <PlaybackStatus sceneKeys={sceneKeys} activeIndex={activeIndex} activeDuration={activeDuration} activeStartTime={activeStartTime} totalDuration={totalDuration} tick={tick} paused={paused} onJumpTo={onJumpTo} />
      <button onClick={onToggleCollapsed} className="controls-icon controls-chevron" title={collapsed ? 'Show controls' : 'Hide controls'} aria-label={collapsed ? 'Show controls' : 'Hide controls'} aria-expanded={!collapsed}>{collapsed ? <ChevronUp /> : <ChevronDown />}</button>
    </div>
  );
}

export default function VideoWithControls() {
  const isIframed = typeof window !== 'undefined' && window.self !== window.top;
  const controls = useSceneControls(SCENE_DURATIONS);
  const [muted, setMuted] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [tapPinned, setTapPinned] = useState(false);
  const sensorRef = useRef<HTMLDivElement | null>(null);
  const handleJumpTo = useCallback((index: number) => {
    controls.jumpTo(index);
    announceSceneSelection(index, controls.sceneKeys);
  }, [controls.jumpTo, controls.sceneKeys]);
  const handlePointerEnter = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse') setHovering(true);
  }, []);
  const handlePointerLeave = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse') setHovering(false);
  }, []);
  const handlePointerDown = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse' && collapsed) setTapPinned(true);
  }, [collapsed]);
  const handleToggleCollapsed = useCallback(() => {
    setCollapsed((value) => {
      if (!value) { setHovering(false); setTapPinned(false); }
      return !value;
    });
  }, []);
  useEffect(() => {
    if (!(collapsed && tapPinned)) return;
    const onOutsideTap = (event: PointerEvent) => {
      if (event.pointerType === 'mouse') return;
      if (sensorRef.current && !sensorRef.current.contains(event.target as Node)) setTapPinned(false);
    };
    document.addEventListener('pointerdown', onOutsideTap);
    return () => document.removeEventListener('pointerdown', onOutsideTap);
  }, [collapsed, tapPinned]);
  useEffect(() => {
    if (!controls.paused) return;
    const running = document.getAnimations().filter((animation) => animation.playState === 'running');
    running.forEach((animation) => animation.pause());
    return () => running.forEach((animation) => animation.play());
  }, [controls.paused]);

  if (!isIframed) return <VideoTemplate />;
  const barVisible = !collapsed || hovering || tapPinned;
  return (
    <div className="relative h-screen w-full overflow-hidden">
      <VideoTemplate key={controls.mountKey} durations={controls.durations} loop paused={controls.paused} muted={muted} onSceneChange={controls.onSceneChange} />
      <div ref={sensorRef} className="controls-sensor" style={{ height: '25%' }} onPointerEnter={handlePointerEnter} onPointerLeave={handlePointerLeave} onPointerDown={handlePointerDown}>
        <div className="flex-1 w-full" aria-hidden="true" />
        <ControlBar
          visible={barVisible} collapsed={collapsed} locked={controls.locked} paused={controls.paused} muted={muted}
          sceneKeys={controls.sceneKeys} activeIndex={controls.activeIndex} activeDuration={controls.activeDuration}
          activeStartTime={controls.activeStartTime} totalDuration={controls.totalDuration} tick={controls.tick}
          onTogglePause={controls.togglePause} onToggleLock={controls.toggleLock} onToggleMute={() => setMuted((value) => !value)}
          onJumpTo={handleJumpTo} onToggleCollapsed={handleToggleCollapsed}
        />
      </div>
    </div>
  );
}
