import { useCallback, useEffect, useRef, useState } from "react";
import AdBanner from "./components/AdBanner";
import "./reaction.css";

type Props = { onBack: () => void };
type Phase = "idle" | "wait" | "go" | "result" | "warn" | "done";
type HistoryEntry = { ms: number; tier: string; at: string };

const TOTAL_ROUNDS = 5;
const STORAGE_KEY = "gomcrazy_reaction_top5_v1";
const TEST_URL = "https://www.gomcrazy.lol/?game=reaction";

function getTier(ms: number) {
  if (ms <= 160) return "초인";
  if (ms <= 200) return "프로급";
  if (ms <= 240) return "번개손";
  if (ms <= 290) return "평균";
  return "워밍업";
}

function readHistory(): HistoryEntry[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is HistoryEntry => {
        return (
          typeof item === "object" &&
          item !== null &&
          typeof (item as HistoryEntry).ms === "number" &&
          Number.isFinite((item as HistoryEntry).ms) &&
          (item as HistoryEntry).ms > 0 &&
          typeof (item as HistoryEntry).tier === "string" &&
          typeof (item as HistoryEntry).at === "string"
        );
      })
      .map((item) => ({
        ms: Math.round(item.ms),
        tier: item.tier.slice(0, 24),
        at: item.at.slice(0, 40),
      }))
      .sort((a, b) => a.ms - b.ms)
      .slice(0, 5);
  } catch {
    return [];
  }
}

function makeStamp() {
  const date = new Date();
  return `${date.getMonth() + 1}/${date.getDate()} ${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

export default function ReactionTestPage({ onBack }: Props) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [times, setTimes] = useState<number[]>([]);
  const [history, setHistory] = useState<HistoryEntry[]>(readHistory);
  const [toast, setToast] = useState("");
  const [fallbackText, setFallbackText] = useState("");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startAtRef = useRef(0);
  const phaseRef = useRef<Phase>("idle");
  const timesRef = useRef<number[]>([]);
  const stageRef = useRef<HTMLButtonElement>(null);
  const handleTapRef = useRef<() => void>(() => undefined);

  const updatePhase = (next: Phase) => {
    phaseRef.current = next;
    setPhase(next);
  };

  const clearRoundTimer = () => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const startRound = useCallback(() => {
    clearRoundTimer();
    updatePhase("wait");
    setToast("");
    setFallbackText("");
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      startAtRef.current = performance.now();
      updatePhase("go");
    }, 1800 + Math.random() * 2700);
  }, []);

  const handleTap = useCallback(() => {
    const current = phaseRef.current;
    if (current === "idle" || current === "done") {
      if (current === "done") {
        timesRef.current = [];
        setTimes([]);
      }
      startRound();
      return;
    }
    if (current === "wait") {
      clearRoundTimer();
      updatePhase("warn");
      return;
    }
    if (current === "warn" || current === "result") {
      startRound();
      return;
    }
    if (current === "go") {
      const elapsed = Math.round(performance.now() - startAtRef.current);
      const nextTimes = [...timesRef.current, elapsed];
      timesRef.current = nextTimes;
      setTimes(nextTimes);
      if (nextTimes.length < TOTAL_ROUNDS) {
        updatePhase("result");
      } else {
        const average = Math.round(nextTimes.reduce((sum, value) => sum + value, 0) / TOTAL_ROUNDS);
        const nextHistory = [...readHistory(), { ms: average, tier: getTier(average), at: makeStamp() }]
          .sort((a, b) => a.ms - b.ms)
          .slice(0, 5);
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextHistory));
        } catch {
          // The current result remains usable even when browser storage is disabled.
        }
        setHistory(nextHistory);
        updatePhase("done");
      }
    }
  }, [startRound]);

  handleTapRef.current = handleTap;

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code !== "Space" || event.repeat) return;
      const target = event.target;
      if (target instanceof HTMLElement && target.closest("button, input, textarea, select, a, [contenteditable='true']")) return;
      if (phaseRef.current === "idle" || phaseRef.current === "wait" || phaseRef.current === "go" ||
        phaseRef.current === "warn" || phaseRef.current === "result" || phaseRef.current === "done") {
        event.preventDefault();
        handleTapRef.current();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      if (timerRef.current !== null) clearTimeout(timerRef.current);
    };
  }, []);

  const reset = () => {
    clearRoundTimer();
    timesRef.current = [];
    setTimes([]);
    setToast("");
    setFallbackText("");
    updatePhase("idle");
  };

  const average = phase === "done" && times.length === TOTAL_ROUNDS
    ? Math.round(times.reduce((sum, value) => sum + value, 0) / TOTAL_ROUNDS)
    : null;
  const tier = average === null ? "—" : getTier(average);
  const shareText = average === null
    ? `내 반응속도는 몇 ms일까? 5회 평균 반응속도 테스트에 도전해 봐. ${TEST_URL}`
    : `내 반응속도 평균 ${average}ms (${getTier(average)} 등급)! 너도 도전해 봐. ${TEST_URL}`;
  const best = history[0]?.ms;

  const shareResult = async () => {
    setToast("");
    setFallbackText("");
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(shareText);
      setToast("도전 문구를 복사했어요.");
    } catch {
      setFallbackText(shareText);
      setToast("클립보드를 사용할 수 없어요. 아래 문구를 선택해 복사하세요.");
    }
  };

  const stageCopy = {
    idle: {
      pill: "5회 측정 · 무설치",
      title: <>초록 신호가 켜지면<br />바로 누르세요</>,
      sub: "플레이 영역을 눌러 시작하세요. Space도 사용할 수 있어요.",
    },
    wait: {
      pill: `${times.length + 1} / ${TOTAL_ROUNDS} 라운드`,
      title: <>초록색을 기다리세요<span className="reaction-ellipsis">…</span></>,
      sub: "지금 누르면 부정 출발이에요.",
    },
    go: {
      pill: `${times.length + 1} / ${TOTAL_ROUNDS} 라운드`,
      title: <>지금 누르세요</>,
      sub: "최대한 빠르게 탭하세요.",
    },
    warn: {
      pill: "너무 빨랐어요",
      title: <>아직 빨간불이에요</>,
      sub: "다시 눌러 이번 라운드를 재도전하세요.",
    },
    result: {
      pill: `${times.length} / ${TOTAL_ROUNDS} 완료`,
      title: <>{times[times.length - 1] ?? "—"} <span className="reaction-ms">ms</span></>,
      sub: "기록됐어요. 눌러 다음 라운드로 가세요.",
    },
    done: {
      pill: "측정 완료",
      title: <>평균 {average ?? "—"} <span className="reaction-ms">ms</span></>,
      sub: `${tier} 등급. 다시 도전하려면 눌러주세요.`,
    },
  }[phase];

  return (
    <>
      <AdBanner position="top" />
      <main className="reaction-page">
        <div className="reaction-shell">
        <header className="reaction-header">
          <button className="reaction-back" type="button" onClick={onBack} data-testid="button-reaction-back">
            <span aria-hidden="true">←</span> 게임 선택
          </button>
          <div className="reaction-brand" aria-label="gomcrazy 반응속도">
            gomcrazy<span>.lol</span><i> / 반응속도</i>
          </div>
          <div className="reaction-header-tag">REFLEX / 05</div>
        </header>

        <section className="reaction-intro" aria-labelledby="reaction-heading">
          <div className="reaction-eyebrow"><span /> QUICK TEST · 5 ROUNDS</div>
          <h1 id="reaction-heading">반응속도 <em>테스트</em></h1>
          <p>신호가 켜지는 순간, 당신의 가장 빠른 클릭을.</p>
        </section>

        <section className="reaction-game" aria-label="반응속도 게임">
          <button
            ref={stageRef}
            type="button"
            className="reaction-stage"
            data-state={phase}
            onClick={() => handleTapRef.current()}
            onKeyDown={(event) => {
              if (event.code === "Space") {
                event.preventDefault();
                if (!event.repeat) handleTapRef.current();
              }
            }}
            aria-label={`${stageCopy.pill}. ${phase === "go" ? "지금 누르세요" : "게임 영역, 눌러 진행"}`}
            aria-live="polite"
            data-testid="button-reaction-stage"
          >
            <span className="reaction-stage-top">
              <span className="reaction-signal" aria-hidden="true" />
              <span className="reaction-round">{stageCopy.pill}</span>
              <span className="reaction-stage-hint">TAP / SPACE</span>
            </span>
            <span className="reaction-stage-center">
              <span className="reaction-stage-title" data-testid="text-reaction-prompt">{stageCopy.title}</span>
              <span className="reaction-stage-sub">{stageCopy.sub}</span>
            </span>
            <span className="reaction-stage-bottom">
              <span>반응 속도 측정</span>
              <span className="reaction-stage-arrow" aria-hidden="true">↗</span>
            </span>
          </button>

          <div className="reaction-stats" aria-label="현재 기록">
            <div className="reaction-stat">
              <span className="reaction-stat-label">평균 속도</span>
              <strong data-testid="text-reaction-average">{average === null ? "—" : `${average}ms`}</strong>
            </div>
            <div className="reaction-stat">
              <span className="reaction-stat-label">내 최고 기록</span>
              <strong data-testid="text-reaction-best">{best === undefined ? "—" : `${best}ms`}</strong>
            </div>
            <div className="reaction-stat reaction-stat-tier">
              <span className="reaction-stat-label">현재 등급</span>
              <strong data-testid="text-reaction-tier">{tier}</strong>
            </div>
          </div>

          <div className="reaction-controls">
            <button className="reaction-button reaction-button-quiet" type="button" onClick={reset} data-testid="button-reaction-reset">
              처음부터 다시
            </button>
            <button className="reaction-button reaction-button-share" type="button" onClick={shareResult} data-testid="button-reaction-share">
              <span aria-hidden="true">↗</span> 결과 문구 복사
            </button>
          </div>
          <div className="reaction-feedback" aria-live="polite" data-testid="status-reaction-share">
            {toast}
          </div>
          {fallbackText && (
            <label className="reaction-fallback">
              <span>복사용 도전 문구</span>
              <textarea readOnly value={fallbackText} onFocus={(event) => event.currentTarget.select()} data-testid="text-reaction-share-fallback" />
            </label>
          )}

          <section className="reaction-panel reaction-rounds" aria-labelledby="reaction-rounds-title">
            <div className="reaction-panel-heading">
              <div>
                <span className="reaction-kicker">YOUR RUN</span>
                <h2 id="reaction-rounds-title">라운드별 기록</h2>
              </div>
              <span className="reaction-round-count" data-testid="text-reaction-round-count">{times.length} <i>/ 5</i></span>
            </div>
            <div className="reaction-bars">
              {Array.from({ length: TOTAL_ROUNDS }, (_, index) => {
                const value = times[index];
                const width = value == null ? 0 : Math.min(100, Math.max(8, Math.round((1 - (value - 120) / 480) * 100)));
                return (
                  <div className={`reaction-bar-row${value == null ? " is-empty" : ""}`} key={index} data-testid={`row-reaction-round-${index + 1}`}>
                    <span className="reaction-bar-label">0{index + 1}</span>
                    <div className="reaction-bar-track" aria-hidden="true">
                      <span className="reaction-bar-fill" style={{ width: `${width}%` }} />
                    </div>
                    <span className="reaction-bar-value" data-testid={`text-reaction-round-${index + 1}`}>{value == null ? "—" : `${value}ms`}</span>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="reaction-panel reaction-history" aria-labelledby="reaction-history-title">
            <div className="reaction-panel-heading">
              <div>
                <span className="reaction-kicker">ON THIS DEVICE</span>
                <h2 id="reaction-history-title">내 브라우저 TOP 5</h2>
              </div>
              <span className="reaction-history-mark">LOCAL</span>
            </div>
            {history.length === 0 ? (
              <p className="reaction-empty" data-testid="text-reaction-history-empty">아직 기록이 없어요. 5회 측정을 끝내면 자동 저장됩니다.</p>
            ) : (
              <ol className="reaction-history-list">
                {history.map((entry, index) => (
                  <li key={`${entry.at}-${entry.ms}-${index}`} data-testid={`row-reaction-history-${index + 1}`}>
                    <span className="reaction-history-rank">0{index + 1}</span>
                    <span className="reaction-history-result">{entry.ms}<small>ms</small><i>{entry.tier}</i></span>
                    <time>{entry.at}</time>
                  </li>
                ))}
              </ol>
            )}
          </section>

          <section className="reaction-faq" aria-labelledby="reaction-faq-title">
            <span className="reaction-kicker">GOOD TO KNOW</span>
            <h2 id="reaction-faq-title">궁금한 점</h2>
            <details>
              <summary>평균 반응속도는 보통 몇 ms인가요?</summary>
              <p>화면과 기기 지연을 포함해 약 200~280ms가 흔해요. 200ms 이하면 꽤 빠른 편이고, 160ms 이하는 최상위권입니다.</p>
            </details>
            <details>
              <summary>PC와 스마트폰 기록이 다른 이유는?</summary>
              <p>모니터 주사율, 마우스 폴링레이트, 터치 지연 때문에 같은 사람도 기기에 따라 기록이 달라질 수 있어요.</p>
            </details>
            <div className="reaction-tiers" aria-label="등급 기준">
              <span>등급 기준</span>
              <b>≤160 초인</b><b>≤200 프로급</b><b>≤240 번개손</b><b>≤290 평균</b><b>&gt;290 워밍업</b>
            </div>
          </section>
        </section>
        <footer className="reaction-footer">
          <span>gomcrazy.lol</span>
          <span>짧게 집중하고, 기록으로 확인하세요.</span>
        </footer>
        </div>
      </main>
      <AdBanner position="bottom" />
    </>
  );
}
