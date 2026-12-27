import { useState, useEffect, useCallback, useRef } from "react";
import AdBanner from "./components/AdBanner";
import "./memory.css";

/* ============================================================
   카드 데이터
   ============================================================ */
const CARD_SETS = {
  easy:   ["🍎","🍌","🍇","🍓","🍊","🍋"],
  normal: ["🍎","🍌","🍇","🍓","🍊","🍋","🐱","🐶"],
  hard:   ["🍎","🍌","🍇","🍓","🍊","🍋","🐱","🐶","🐼","🦊"],
};

const DIFF_LABEL: Record<string, string> = {
  easy:   "쉬움 (6쌍)",
  normal: "보통 (8쌍)",
  hard:   "어려움 (10쌍)",
};

const GRID_COLS: Record<string, number> = {
  easy: 4,
  normal: 4,
  hard: 5,
};

const PREVIEW_SECS = 3;

type Difficulty = "easy" | "normal" | "hard";

type Card = {
  id: number;
  emoji: string;
  flipped: boolean;
  matched: boolean;
};

type Phase = "select" | "preview" | "playing" | "gameover";

type MemoryEntry = {
  id?: string;
  nickname: string;
  moves: number;
  time: number;
  difficulty: string;
  date: string;
};

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function createCards(difficulty: Difficulty): Card[] {
  const emojis = CARD_SETS[difficulty];
  const pairs = [...emojis, ...emojis];
  return shuffle(pairs).map((emoji, i) => ({ id: i, emoji, flipped: true, matched: false }));
}

function formatTime(ms: number) {
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  return m > 0 ? `${m}분 ${s % 60}초` : `${s}초`;
}

/* ============================================================
   메인 컴포넌트
   ============================================================ */
export default function MemoryGamePage({ onBack }: { onBack: () => void }) {
  const [difficulty, setDifficulty] = useState<Difficulty>("normal");
  const [phase, setPhase] = useState<Phase>("select");
  const [cards, setCards] = useState<Card[]>([]);
  const [selected, setSelected] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [matched, setMatched] = useState(0);
  const [preview, setPreview] = useState(PREVIEW_SECS);
  const [elapsed, setElapsed] = useState(0);
  const [isChecking, setIsChecking] = useState(false);

  /* 순위보드 */
  const [leaderboard, setLeaderboard] = useState<MemoryEntry[]>([]);
  const [nicknameInput, setNicknameInput] = useState("");
  const [rankSaved, setRankSaved] = useState(false);
  const [lbLoading, setLbLoading] = useState(false);

  const timerRef   = useRef<ReturnType<typeof setInterval> | null>(null);
  const startRef   = useRef<number>(0);
  const elapsedRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const nicknameRef = useRef<HTMLInputElement>(null);

  const finalMovesRef = useRef(0);
  const finalTimeRef  = useRef(0);
  const finalDiffRef  = useRef<Difficulty>("normal");

  /* 순위보드 로드 */
  const fetchLeaderboard = useCallback(() => {
    setLbLoading(true);
    fetch("/api/leaderboard?game=memory")
      .then(r => r.json())
      .then((data: { leaderboard?: MemoryEntry[] }) => {
        if (Array.isArray(data.leaderboard)) setLeaderboard(data.leaderboard);
      })
      .catch(() => {})
      .finally(() => setLbLoading(false));
  }, []);

  useEffect(() => { fetchLeaderboard(); }, [fetchLeaderboard]);

  /* 게임 시작 */
  const startGame = useCallback(() => {
    const newCards = createCards(difficulty);
    setCards(newCards);
    setSelected([]);
    setMoves(0);
    setMatched(0);
    setElapsed(0);
    setPreview(PREVIEW_SECS);
    setNicknameInput("");
    setRankSaved(false);
    finalDiffRef.current = difficulty;
    setPhase("preview");
  }, [difficulty]);

  /* 프리뷰 카운트다운 */
  useEffect(() => {
    if (phase !== "preview") return;
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setPreview(p => {
        if (p <= 1) {
          clearInterval(timerRef.current!);
          timerRef.current = null;
          setCards(prev => prev.map(c => ({ ...c, flipped: false })));
          setPhase("playing");
          startRef.current = Date.now();
          return 0;
        }
        return p - 1;
      });
    }, 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [phase]);

  /* 경과 시간 타이머 */
  useEffect(() => {
    if (phase !== "playing") {
      if (elapsedRef.current) clearInterval(elapsedRef.current);
      return;
    }
    elapsedRef.current = setInterval(() => {
      setElapsed(Date.now() - startRef.current);
    }, 100);
    return () => { if (elapsedRef.current) clearInterval(elapsedRef.current); };
  }, [phase]);

  /* 카드 클릭 */
  const handleCardClick = useCallback((id: number) => {
    if (phase !== "playing" || isChecking) return;
    setCards(prev => {
      const card = prev[id];
      if (card.flipped || card.matched) return prev;
      return prev.map((c, i) => i === id ? { ...c, flipped: true } : c);
    });
    setSelected(prev => {
      if (prev.includes(id)) return prev;
      return [...prev, id];
    });
  }, [phase, isChecking]);

  /* 두 장 선택 → 매칭 검사 */
  useEffect(() => {
    if (selected.length !== 2) return;
    setIsChecking(true);
    setMoves(m => m + 1);
    const [a, b] = selected;
    const cardA = cards[a];
    const cardB = cards[b];

    if (cardA.emoji === cardB.emoji) {
      setTimeout(() => {
        setCards(prev => prev.map((c, i) =>
          i === a || i === b ? { ...c, matched: true } : c
        ));
        setMatched(m => {
          const next = m + 1;
          const total = CARD_SETS[difficulty].length;
          if (next >= total) {
            if (elapsedRef.current) clearInterval(elapsedRef.current);
            const finalTime = Date.now() - startRef.current;
            setElapsed(finalTime);
            finalTimeRef.current = finalTime;
            finalMovesRef.current = moves + 1;
            setPhase("gameover");
            setTimeout(() => nicknameRef.current?.focus(), 200);
          }
          return next;
        });
        setSelected([]);
        setIsChecking(false);
      }, 500);
    } else {
      setTimeout(() => {
        setCards(prev => prev.map((c, i) =>
          (i === a || i === b) && !c.matched ? { ...c, flipped: false } : c
        ));
        setSelected([]);
        setIsChecking(false);
      }, 900);
    }
  }, [selected]);

  /* 순위 등록 */
  const submitToLeaderboard = async () => {
    const nick = nicknameInput.trim();
    if (!nick) { nicknameRef.current?.focus(); return; }
    try {
      const res = await fetch("/api/leaderboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          game: "memory",
          nickname: nick,
          moves: finalMovesRef.current,
          time: finalTimeRef.current,
          difficulty: finalDiffRef.current,
        }),
      });
      if (res.ok) { setRankSaved(true); fetchLeaderboard(); }
    } catch { setRankSaved(true); }
  };

  const total = CARD_SETS[difficulty].length;
  const cols  = GRID_COLS[difficulty];

  return (
    <div className="mem-page">
      <AdBanner position="top" />

      <div className="mem-inner">
        <div className="mem-header">
          <button className="mem-back" onClick={onBack}>← 뒤로</button>
          <h1 className="mem-title">🧠 기억력 카드 게임</h1>
        </div>

        {/* 난이도 선택 */}
        {phase === "select" && (
          <div className="mem-select">
            <p className="mem-desc">
              카드 위치를 기억했다가 같은 그림끼리 짝을 맞춰보세요!<br />
              게임 시작 후 <strong>{PREVIEW_SECS}초</strong> 동안 카드 위치를 보여줍니다.
            </p>
            <div className="mem-diff-btns">
              {(["easy","normal","hard"] as Difficulty[]).map(d => (
                <button
                  key={d}
                  className={`mem-diff-btn${difficulty === d ? " active" : ""}`}
                  onClick={() => setDifficulty(d)}
                >
                  {DIFF_LABEL[d]}
                </button>
              ))}
            </div>
            <button className="mem-start-btn" onClick={startGame}>게임 시작</button>

            {/* 선택 화면 순위보드 */}
            <div className="mem-leaderboard">
              <h3 className="mem-lb-title">🏆 전체 순위보드</h3>
              <div className="mem-lb-table">
                <div className="mem-lb-header">
                  <span>순위</span>
                  <span>닉네임</span>
                  <span>난이도</span>
                  <span>시도</span>
                  <span>시간</span>
                </div>
                {lbLoading ? (
                  <p className="mem-lb-empty">불러오는 중...</p>
                ) : leaderboard.length === 0 ? (
                  <p className="mem-lb-empty">아직 등록된 순위가 없습니다.<br/>첫 번째 도전자가 되어보세요!</p>
                ) : leaderboard.slice(0, 20).map((entry, i) => (
                  <div key={i} className={`mem-lb-row${i === 0 ? " mem-lb-gold" : i === 1 ? " mem-lb-silver" : i === 2 ? " mem-lb-bronze" : ""}`}>
                    <span className="mem-lb-rank">{i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : i + 1}</span>
                    <span className="mem-lb-nick">{entry.nickname}</span>
                    <span className="mem-lb-diff">{DIFF_LABEL[entry.difficulty] ?? entry.difficulty}</span>
                    <span className="mem-lb-moves">{entry.moves}번</span>
                    <span className="mem-lb-time">{formatTime(entry.time)}</span>
                  </div>
                ))}
              </div>
              <button className="mem-lb-clear"
                onClick={async () => {
                  const key = window.prompt("🔑 관리자 키를 입력하세요:");
                  if (!key) return;
                  if (!confirm("기억력 게임 순위보드를 초기화할까요?")) return;
                  try {
                    const res = await fetch("/api/leaderboard?game=memory", {
                      method: "DELETE",
                      headers: { "x-admin-key": key },
                    });
                    if (res.ok) setLeaderboard([]);
                    else alert("⚠ 관리자 키가 올바르지 않습니다.");
                  } catch { alert("⚠ 서버 연결 실패."); }
                }}
              >순위 초기화</button>
            </div>
          </div>
        )}

        {/* 프리뷰 / 플레이 */}
        {(phase === "preview" || phase === "playing") && (
          <>
            <div className="mem-status-bar">
              <span className="mem-stat">⏱ {formatTime(elapsed)}</span>
              <span className="mem-stat">🎯 {matched}/{total} 쌍</span>
              <span className="mem-stat">👆 {moves}번</span>
              {phase === "preview" && (
                <span className="mem-countdown">{preview}초 후 뒤집힙니다!</span>
              )}
            </div>

            <div
              className="mem-grid"
              style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}
            >
              {cards.map((card, i) => (
                <button
                  key={card.id}
                  className={`mem-card${card.flipped || card.matched ? " flipped" : ""}${card.matched ? " matched" : ""}${selected.includes(i) && !card.matched ? " selected" : ""}`}
                  onClick={() => handleCardClick(i)}
                  disabled={card.flipped || card.matched || phase === "preview" || isChecking}
                  aria-label={card.flipped || card.matched ? card.emoji : "카드"}
                >
                  <div className="mem-card-inner">
                    <div className="mem-card-front">{card.emoji}</div>
                    <div className="mem-card-back">?</div>
                  </div>
                </button>
              ))}
            </div>

            <button className="mem-give-up" onClick={() => setPhase("select")}>그만하기</button>
          </>
        )}

        {/* 게임 종료 */}
        {phase === "gameover" && (
          <div className="mem-result">
            <div className="mem-result-emoji">🎉</div>
            <h2 className="mem-result-title">완성!</h2>
            <div className="mem-result-stats">
              <div className="mem-result-stat">
                <span className="mem-result-label">걸린 시간</span>
                <span className="mem-result-value">{formatTime(elapsed)}</span>
              </div>
              <div className="mem-result-stat">
                <span className="mem-result-label">시도 횟수</span>
                <span className="mem-result-value">{moves}번</span>
              </div>
              <div className="mem-result-stat">
                <span className="mem-result-label">난이도</span>
                <span className="mem-result-value">{DIFF_LABEL[difficulty]}</span>
              </div>
            </div>

            {/* 순위 등록 */}
            {!rankSaved ? (
              <div className="mem-rank-submit">
                <p className="mem-rank-label">🏅 순위보드에 기록할까요?</p>
                <div className="mem-rank-row">
                  <input
                    ref={nicknameRef}
                    type="text"
                    className="mem-nickname-input"
                    placeholder="닉네임 입력..."
                    value={nicknameInput}
                    onChange={e => setNicknameInput(e.target.value)}
                    onKeyDown={e => { if (e.key === "Enter") submitToLeaderboard(); }}
                    maxLength={12}
                    autoComplete="off"
                  />
                  <button className="mem-rank-save-btn" onClick={submitToLeaderboard}>등록</button>
                </div>
                <button className="mem-give-up" onClick={() => setPhase("select")}>건너뛰기</button>
              </div>
            ) : (
              <p className="mem-rank-saved-msg">✅ 순위보드에 등록됐습니다!</p>
            )}

            <div className="mem-result-btns">
              <button className="mem-start-btn" onClick={startGame}>다시 도전</button>
              <button className="mem-diff-change" onClick={() => setPhase("select")}>순위 보기</button>
            </div>
          </div>
        )}
      </div>

      <AdBanner position="bottom" />
    </div>
  );
}
