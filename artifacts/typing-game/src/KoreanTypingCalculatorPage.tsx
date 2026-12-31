import { useEffect, useMemo, useRef, useState } from "react";
import AdBanner from "./components/AdBanner";
import "./typing-calculator.css";

type Props = { onBack?: () => void };
type Mode = "measure" | "timed";
type Phase = "ready" | "playing" | "finished";
type RecordEntry = {
  id: string;
  duration: 30 | 60;
  peakCpm: number;
  averageCpm: number;
  accuracy: number;
  grade: string;
  at: string;
};

const STORAGE_KEY = "gomcrazy_korean_typing_records_v1";
const SENTENCES = [
  { text: "가는 말이 고와야 오는 말이 곱다.", source: "속담" },
  { text: "천 리 길도 한 걸음부터.", source: "속담" },
  { text: "오늘 걷지 않으면 내일은 뛰어야 한다.", source: "명언" },
  { text: "작은 습관이 모여 큰 변화를 만든다.", source: "한 줄 문장" },
  { text: "비 온 뒤에 땅이 굳어진다.", source: "속담" },
  { text: "천천히 가도 멈추지 않으면 괜찮다.", source: "한 줄 문장" },
  { text: "아침에 창문을 열어 맑은 공기를 마셨다.", source: "일상 문장" },
  { text: "좋은 질문은 좋은 답보다 오래 남는다.", source: "명언" },
  { text: "친구와 나눈 따뜻한 차 한 잔이 좋았다.", source: "일상 문장" },
  { text: "배움에는 끝이 없고, 익힘에는 시간이 든다.", source: "한 줄 문장" },
  { text: "고생 끝에 낙이 온다.", source: "속담" },
  { text: "마음이 급할수록 숨을 한 번 고른다.", source: "일상 문장" },
  { text: "시작이 반이다.", source: "속담" },
  { text: "빛나는 순간은 꾸준한 하루에서 온다.", source: "한 줄 문장" },
];

function readRecords(): RecordEntry[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is RecordEntry => {
      if (!item || typeof item !== "object") return false;
      const record = item as Partial<RecordEntry>;
      return typeof record.id === "string" &&
        (record.duration === 30 || record.duration === 60) &&
        typeof record.peakCpm === "number" && Number.isFinite(record.peakCpm) &&
        typeof record.averageCpm === "number" && Number.isFinite(record.averageCpm) &&
        typeof record.accuracy === "number" && Number.isFinite(record.accuracy) &&
        typeof record.grade === "string" && typeof record.at === "string";
    }).slice(0, 8);
  } catch {
    return [];
  }
}

function getGrade(cpm: number) {
  if (cpm >= 420) return "S";
  if (cpm >= 320) return "A";
  if (cpm >= 230) return "B";
  if (cpm >= 140) return "C";
  return "D";
}

function formatDate(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "기록";
  return new Intl.DateTimeFormat("ko-KR", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" }).format(date);
}

function wordCount(text: string) {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/u).length : 0;
}

export default function KoreanTypingCalculatorPage({ onBack = () => { window.location.href = "/"; } }: Props) {
  const [mode, setMode] = useState<Mode>("measure");
  const [measureText, setMeasureText] = useState("");
  const [duration, setDuration] = useState<30 | 60>(30);
  const [phase, setPhase] = useState<Phase>("ready");
  const [prompt, setPrompt] = useState(SENTENCES[0]);
  const [typed, setTyped] = useState("");
  const [remaining, setRemaining] = useState(30);
  const [records, setRecords] = useState<RecordEntry[]>(readRecords);
  const [storageNotice, setStorageNotice] = useState("");
  const [clock, setClock] = useState(0);
  const freeStartRef = useRef<number | null>(null);
  const gameStartRef = useRef<number | null>(null);
  const composingRef = useRef(false);
  const typedRef = useRef("");
  const lastPromptRef = useRef(-1);
  const peakRef = useRef(0);
  const speedSamplesRef = useRef<number[]>([]);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const finalMetricsRef = useRef({ peak: 0, average: 0, accuracy: 0 });

  const measureStats = useMemo(() => {
    const codepoints = Array.from(measureText);
    const elapsed = freeStartRef.current === null ? 0 : Math.max(0, (clock - freeStartRef.current) / 1000);
    return {
      all: codepoints.length,
      compact: codepoints.filter((char) => !/\s/u.test(char)).length,
      words: wordCount(measureText),
      lines: measureText.length ? measureText.split(/\r\n|\r|\n/u).length : 0,
      bytes: new TextEncoder().encode(measureText).length,
      cpm: elapsed > 0 ? Math.round(codepoints.length * 60 / elapsed) : 0,
      elapsed: Math.floor(elapsed),
    };
  }, [measureText, clock]);

  const targetChars = Array.from(prompt.text);
  const typedChars = Array.from(typed);
  const correctChars = typedChars.reduce((sum, char, index) => sum + (char === targetChars[index] ? 1 : 0), 0);
  const accuracy = typedChars.length ? Math.round(correctChars / typedChars.length * 100) : 0;
  const progress = Math.min(100, Math.round(typedChars.length / targetChars.length * 100));
  const peakCpm = phase === "finished" ? finalMetricsRef.current.peak : peakRef.current;
  const averageCpm = phase === "finished" ? finalMetricsRef.current.average : 0;
  const resultAccuracy = phase === "finished" ? finalMetricsRef.current.accuracy : accuracy;
  const bestRecord = records.filter((record) => record.duration === duration).sort((a, b) => b.peakCpm - a.peakCpm)[0];

  useEffect(() => {
    const interval = window.setInterval(() => {
      const now = performance.now();
      setClock(now);
      if (phase === "playing" && gameStartRef.current !== null) {
        const elapsed = (now - gameStartRef.current) / 1000;
        const nextRemaining = Math.max(0, Math.ceil(duration - elapsed));
        setRemaining(nextRemaining);
        const activeSamples = speedSamplesRef.current.filter((stamp) => now - stamp <= 5000);
        const rollingCpm = activeSamples.length * 12;
        peakRef.current = Math.max(peakRef.current, rollingCpm);
        if (elapsed >= duration) finishGame();
      }
    }, 100);
    return () => window.clearInterval(interval);
  }, [duration, phase]);

  function finishGame() {
    if (gameStartRef.current === null) return;
    const now = performance.now();
    const elapsed = Math.min(duration, Math.max(0.1, (now - gameStartRef.current) / 1000));
    const chars = Array.from(typedRef.current);
    const correct = chars.reduce((sum, char, index) => sum + (char === targetChars[index] ? 1 : 0), 0);
    const avg = Math.round(correct * 60 / elapsed);
    const currentPeak = Math.max(peakRef.current, Math.round(correct * 60 / elapsed));
    const acc = chars.length ? Math.round(correct / chars.length * 100) : 0;
    const grade = getGrade(currentPeak);
    finalMetricsRef.current = { peak: currentPeak, average: avg, accuracy: acc };
    const entry: RecordEntry = {
      id: `${Date.now()}-${Math.round(now)}`,
      duration,
      peakCpm: currentPeak,
      averageCpm: avg,
      accuracy: acc,
      grade,
      at: new Date().toISOString(),
    };
    const next = [entry, ...records].slice(0, 8);
    setRecords(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setStorageNotice("");
    } catch {
      setStorageNotice("브라우저 저장을 사용할 수 없어 이번 기록은 이 화면에서만 보여요.");
    }
    gameStartRef.current = null;
    setPhase("finished");
  }

  function startGame() {
    let index = Math.floor(Math.random() * SENTENCES.length);
    if (SENTENCES.length > 1 && index === lastPromptRef.current) index = (index + 1) % SENTENCES.length;
    lastPromptRef.current = index;
    setPrompt(SENTENCES[index]);
    setTyped("");
    typedRef.current = "";
    speedSamplesRef.current = [];
    peakRef.current = 0;
    finalMetricsRef.current = { peak: 0, average: 0, accuracy: 0 };
    setRemaining(duration);
    setPhase("playing");
    gameStartRef.current = performance.now();
    window.setTimeout(() => inputRef.current?.focus(), 40);
  }

  function updateTimedInput(value: string, shouldCount = true) {
    setTyped(value);
    if (shouldCount && phase === "playing") {
      const previous = Array.from(typedRef.current);
      const next = Array.from(value);
      let common = 0;
      while (common < previous.length && common < next.length && previous[common] === next[common]) common += 1;
      const added = Math.max(0, next.length - common);
      const now = performance.now();
      for (let i = 0; i < added; i += 1) speedSamplesRef.current.push(now);
    }
    typedRef.current = value;
  }

  function clearMeasure() {
    setMeasureText("");
    freeStartRef.current = null;
    setClock(performance.now());
  }

  function selectMode(next: Mode) {
    setMode(next);
    if (phase === "playing") {
      gameStartRef.current = null;
      setPhase("ready");
      setTyped("");
      typedRef.current = "";
      speedSamplesRef.current = [];
      peakRef.current = 0;
      setRemaining(duration);
    }
  }

  return (
    <>
      <AdBanner position="top" />
      <main className="ktc-page">
        <div className="ktc-shell">
        <header className="ktc-header">
          <button className="ktc-back" type="button" onClick={onBack} data-testid="button-typing-calculator-back">
            <span aria-hidden="true">←</span> 게임 선택
          </button>
          <div className="ktc-brand" aria-label="gomcrazy 한글 타자 도구">gomcrazy<span>.lol</span><i> / 한글 타자</i></div>
          <div className="ktc-header-mark">KOREAN / TYPE</div>
        </header>

        <section className="ktc-intro" aria-labelledby="ktc-title">
          <div className="ktc-eyebrow"><span /> TYPE AT YOUR OWN RHYTHM</div>
          <h1 id="ktc-title">한글 타자 <em>계산기</em></h1>
          <p>글자 수를 바로 확인하거나, 짧은 문장으로 속도를 재보세요.</p>
        </section>

        <nav className="ktc-mode-switch" aria-label="계산 방식">
          <button type="button" className={`ktc-mode-button${mode === "measure" ? " is-active" : ""}`} onClick={() => selectMode("measure")} aria-pressed={mode === "measure"} data-testid="button-typing-mode-measure">
            <span className="ktc-mode-index">01</span><span>글자 수 계산</span>
          </button>
          <button type="button" className={`ktc-mode-button${mode === "timed" ? " is-active" : ""}`} onClick={() => selectMode("timed")} aria-pressed={mode === "timed"} data-testid="button-typing-mode-timed">
            <span className="ktc-mode-index">02</span><span>타자 속도 측정</span>
          </button>
        </nav>

        {mode === "measure" ? (
          <section className="ktc-workspace" aria-labelledby="ktc-measure-heading">
            <div className="ktc-panel-heading">
              <div><span className="ktc-kicker">LIVE COUNTER</span><h2 id="ktc-measure-heading">텍스트를 입력하세요</h2></div>
              <span className="ktc-live-pill"><i /> 실시간 계산</span>
            </div>
            <label className="ktc-sr-only" htmlFor="ktc-measure-input">글자 수를 계산할 텍스트</label>
            <textarea
              id="ktc-measure-input"
              className="ktc-measure-input"
              value={measureText}
              onChange={(event) => {
                const value = event.target.value;
                setMeasureText(value);
                if (value && freeStartRef.current === null) freeStartRef.current = performance.now();
                if (!value) {
                  freeStartRef.current = null;
                  setClock(performance.now());
                }
              }}
              placeholder="여기에 한글 문장이나 글을 붙여넣거나 입력해 보세요."
              spellCheck={false}
              data-testid="input-typing-measure"
            />
            <div className="ktc-measure-foot">
              <span>{measureText.length === 0 ? "입력을 시작하면 세션 타이머가 함께 시작됩니다." : `측정 중 · ${Math.floor(measureStats.elapsed / 60)}:${String(measureStats.elapsed % 60).padStart(2, "0")}`}</span>
              <button type="button" className="ktc-clear-button" onClick={clearMeasure} disabled={!measureText} data-testid="button-typing-clear">내용 지우기</button>
            </div>
            <div className="ktc-metrics" aria-label="텍스트 통계">
              <div className="ktc-metric ktc-metric-featured"><span>공백 포함 글자</span><strong data-testid="text-typing-count-all" aria-live="polite">{measureStats.all.toLocaleString("ko-KR")}</strong><small>자</small></div>
              <div className="ktc-metric"><span>공백 제외</span><strong data-testid="text-typing-count-compact" aria-live="polite">{measureStats.compact.toLocaleString("ko-KR")}</strong><small>자</small></div>
              <div className="ktc-metric"><span>단어</span><strong data-testid="text-typing-count-words" aria-live="polite">{measureStats.words.toLocaleString("ko-KR")}</strong><small>개</small></div>
              <div className="ktc-metric"><span>줄</span><strong data-testid="text-typing-count-lines" aria-live="polite">{measureStats.lines.toLocaleString("ko-KR")}</strong><small>줄</small></div>
              <div className="ktc-metric"><span>UTF-8 용량</span><strong data-testid="text-typing-count-bytes" aria-live="polite">{measureStats.bytes.toLocaleString("ko-KR")}</strong><small>bytes</small></div>
              <div className="ktc-metric ktc-metric-speed"><span>현재 타자 속도</span><strong data-testid="text-typing-live-cpm" aria-live="polite">{measureStats.cpm.toLocaleString("ko-KR")}</strong><small>CPM</small></div>
            </div>
            <p className="ktc-note">{measureText.length === 0 ? "빈 텍스트는 글자·단어·줄 수를 0으로 표시합니다." : "한글은 화면에 보이는 글자 단위로 세며, 바이트는 UTF-8 기준이에요."}</p>
          </section>
        ) : (
          <section className="ktc-workspace ktc-game-workspace" aria-labelledby="ktc-game-heading">
            <div className="ktc-panel-heading">
              <div><span className="ktc-kicker">FOCUSED SESSION</span><h2 id="ktc-game-heading">짧게 집중하고, 기록으로</h2></div>
              <span className="ktc-local-mark">기록은 이 기기에 저장</span>
            </div>
            <div className="ktc-duration-row" aria-label="세션 길이 선택">
              <span className="ktc-field-label">세션 길이</span>
              <div className="ktc-duration-options">
                {([30, 60] as const).map((seconds) => (
                  <button key={seconds} type="button" className={`ktc-duration${duration === seconds ? " is-selected" : ""}`} onClick={() => { setDuration(seconds); setRemaining(seconds); if (phase !== "playing") setPhase("ready"); }} aria-pressed={duration === seconds} disabled={phase === "playing"} data-testid={`button-typing-duration-${seconds}`}>
                    <strong>{seconds}</strong><span>초</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="ktc-typing-stage" data-state={phase}>
              <div className="ktc-stage-top">
                <span className="ktc-source">{prompt.source}</span>
                <div className="ktc-countdown" data-testid="text-typing-countdown" aria-live="polite">
                  <span>{phase === "finished" ? "완료" : "남은 시간"}</span><strong>{phase === "finished" ? "00" : String(remaining).padStart(2, "0")}<small>{phase === "finished" ? "" : "s"}</small></strong>
                </div>
              </div>
              <p className="ktc-prompt" data-testid="text-typing-prompt">{prompt.text}</p>
              <div className="ktc-progress-track" role="progressbar" aria-label="입력 진행률" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
                <span style={{ width: `${progress}%` }} />
              </div>
              <div className="ktc-stage-bottom"><span>진행도 <b data-testid="text-typing-progress">{typedChars.length} / {targetChars.length}</b></span><span>정확도 <b data-testid="text-typing-live-accuracy">{accuracy}%</b></span></div>
            </div>
            {phase === "ready" && (
              <div className="ktc-ready">
                <p>화면에 나온 문장을 그대로 입력하세요. 한글 입력기를 사용할 수 있어요.</p>
                <button type="button" className="ktc-primary-button" onClick={startGame} data-testid="button-typing-start">측정 시작 <span aria-hidden="true">↗</span></button>
              </div>
            )}
            {phase === "playing" && (
              <div className="ktc-input-wrap">
                <label htmlFor="ktc-game-input" className="ktc-field-label">문장 입력</label>
                <textarea
                  ref={inputRef}
                  id="ktc-game-input"
                  className="ktc-game-input"
                  value={typed}
                  onChange={(event) => updateTimedInput(event.target.value, !composingRef.current)}
                  onCompositionStart={() => { composingRef.current = true; }}
                  onCompositionEnd={(event) => { composingRef.current = false; updateTimedInput(event.currentTarget.value, true); }}
                  placeholder="여기에 문장을 입력하세요."
                  autoCapitalize="off"
                  autoCorrect="off"
                  spellCheck={false}
                  data-testid="input-typing-game"
                />
                <p className="ktc-input-hint">문장을 끝까지 입력하지 않아도 시간이 끝나면 결과를 보여드려요.</p>
              </div>
            )}
            {phase === "finished" && (
              <section className="ktc-result" aria-labelledby="ktc-result-heading" aria-live="polite">
                <div className="ktc-result-grade"><span>등급</span><strong data-testid="text-typing-grade">{getGrade(peakCpm)}</strong></div>
                <div className="ktc-result-main"><span className="ktc-kicker">SESSION COMPLETE</span><h3 id="ktc-result-heading">이번 기록</h3><p><strong data-testid="text-typing-peak-cpm">{peakCpm}</strong><span> 최고 CPM</span></p></div>
                <div className="ktc-result-stats">
                  <div><span>평균 속도</span><strong data-testid="text-typing-average-cpm">{averageCpm} <small>CPM</small></strong></div>
                  <div><span>정확도</span><strong data-testid="text-typing-result-accuracy">{resultAccuracy}<small>%</small></strong></div>
                </div>
                <p className="ktc-grade-guide">등급 기준 · S 420 이상 · A 320 이상 · B 230 이상 · C 140 이상 · D 140 미만</p>
                {storageNotice && <p className="ktc-storage-notice" role="status">{storageNotice}</p>}
                <button type="button" className="ktc-primary-button ktc-retry-button" onClick={startGame} data-testid="button-typing-retry">다시 측정 <span aria-hidden="true">↻</span></button>
              </section>
            )}
            <section className="ktc-record-panel" aria-labelledby="ktc-record-heading">
              <div className="ktc-panel-heading ktc-record-heading">
                <div><span className="ktc-kicker">ON THIS DEVICE</span><h3 id="ktc-record-heading">최근 기록</h3></div>
                <span className="ktc-local-mark">LOCAL</span>
              </div>
              {records.length === 0 ? (
                <p className="ktc-empty-records" data-testid="text-typing-records-empty">아직 기록이 없어요. 첫 세션을 마치면 이곳에 저장됩니다.</p>
              ) : (
                <ol className="ktc-record-list">
                  {records.slice(0, 5).map((record, index) => (
                    <li key={record.id} data-testid={`row-typing-record-${index + 1}`}>
                      <span className="ktc-record-rank">0{index + 1}</span>
                      <strong>{record.peakCpm}<small> CPM</small></strong>
                      <span className="ktc-record-meta">{record.duration}s · {record.grade} · {record.accuracy}%</span>
                      <time dateTime={record.at}>{formatDate(record.at)}</time>
                    </li>
                  ))}
                </ol>
              )}
              <p className="ktc-best-line" data-testid="text-typing-best-record">선택한 세션 최고 기록 <strong>{bestRecord ? `${bestRecord.peakCpm} CPM` : "—"}</strong></p>
            </section>
          </section>
        )}

        <footer className="ktc-footer"><span>gomcrazy.lol</span><span>입력 내용은 서버로 전송되지 않습니다.</span></footer>
        </div>
      </main>
      <AdBanner position="bottom" />
    </>
  );
}
