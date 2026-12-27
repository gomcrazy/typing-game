import { useEffect, useRef, useState, useCallback } from "react";
import "./game.css";
import GuidePage from "./GuidePage";
import PrivacyPage from "./PrivacyPage";
import UpdateLogPage from "./UpdateLogPage";
import MemoryGamePage from "./MemoryGamePage";
import ReactionTestPage from "./ReactionTestPage";
import KoreanTypingCalculatorPage from "./KoreanTypingCalculatorPage";
import HomeScreen from "./HomeScreen";
import AdBanner from "./components/AdBanner";

/* ============================================================
   기본 단어 데이터베이스
   ============================================================ */
const WORD_LIST = {
  easy: [
    "cat", "dog", "run", "fly", "eat", "sun", "map", "key",
    "cup", "hat", "red", "big", "pen", "box", "arm", "leg",
    "eye", "sky", "sea", "car", "bus", "fan", "bag", "bed",
    "ice", "egg", "ant", "bee", "fox", "owl", "cow", "hen",
    "사과", "바나나", "고양이", "강아지", "하늘", "바다", "나무",
    "꽃", "별", "달", "해", "비", "눈", "불", "물", "집",
    // +50
    "jam", "tin", "lip", "rib", "hip", "web", "net", "log", "rod", "pin",
    "bin", "mud", "oak", "ark", "elm", "ash", "hub", "jet", "jug", "keg",
    "lab", "lap", "lid", "mop", "nap",
    "길", "산", "강", "밥", "책", "문", "손", "발", "입", "귀",
    "코", "빛", "숲", "땅", "봄", "새", "구름", "돌", "풀", "바람",
    "여름", "하루", "파도", "나비", "오리",
  ],
  normal: [
    "apple", "brain", "cloud", "dance", "eagle", "flame", "grape",
    "happy", "image", "juice", "knife", "light", "magic", "night",
    "ocean", "piano", "queen", "river", "sharp", "tiger",
    "voice", "water", "yellow", "zipper", "bridge",
    "castle", "dragon", "forest", "garden", "hunter", "island",
    "jungle", "kitten", "lemon", "monkey", "orange",
    "컴퓨터", "키보드", "마우스", "프린터", "모니터", "스마트폰",
    "자동차", "비행기", "기차역", "도서관", "영화관", "수영장",
    "피자가게", "커피숍", "편의점", "약국",
    // +50
    "amber", "blade", "charm", "depot", "ember", "frost", "globe",
    "hedge", "ivory", "joker", "karma", "lunar", "model", "noble",
    "orbit", "pixel", "quest", "rival", "scout", "solar",
    "track", "valor", "vapor", "waltz", "youth",
    "노트북", "초콜릿", "건강관리", "음악감상", "여행계획",
    "생일파티", "봄소풍", "여름휴가", "가을단풍", "겨울방학",
    "친구관계", "한국음식", "아이스크림", "도시생활", "방학여행",
    "공부하기", "운동하기", "책읽기", "영화보기", "요리하기",
    "사진찍기", "노래듣기", "게임하기", "산책하기", "동네카페",
  ],
  hard: [
    "adventure", "beautiful", "celebrate", "dangerous", "efficient",
    "fantastic", "gorgeous", "happiness", "important", "justified",
    "knowledge", "necessary", "orchestra",
    "perfectly", "qualified", "resources", "structure", "telephone",
    "universal", "variation", "wonderful",
    "algorithm", "benchmark", "carefully", "dashboard", "establish",
    "framework", "gradients", "highlight", "interview", "javascript",
    "keyboards", "lightning", "marketing", "nutrition", "objective",
    "reference", "technical",
    "인공지능", "빅데이터", "사물인터넷", "클라우드컴퓨팅",
    "프로그래밍", "알고리즘", "데이터베이스", "머신러닝",
    "블록체인", "메타버스", "가상현실",
    // +50
    "accomplish", "community", "completely", "dedicated", "essential",
    "frequency", "guarantee", "hurricane", "implement", "landscape",
    "mechanism", "operation", "otherwise", "potential", "principle",
    "prototype", "recommend", "regarding", "residence", "sensitive",
    "situation", "something", "together", "training", "ultimate",
    "정보통신기술", "오픈소스코드", "신재생에너지", "인공지능기술", "클라우드서비스",
    "빅데이터분석", "사이버보안위협", "증강현실기술", "자율주행자동차", "스마트홈시스템",
    "디지털마케팅", "환경보호운동", "우주항공기술", "나노기술혁신", "양자컴퓨팅기술",
    "로봇공학기술", "전자상거래플랫폼", "스마트팩토리", "핀테크서비스", "바이오기술혁신",
    "딥러닝알고리즘", "소셜네트워크서비스", "친환경에너지기술", "사이버공격방어", "데이터프라이버시",
  ],
};

type Difficulty = "easy" | "normal" | "hard";
type Page = "home" | "game" | "guide" | "privacy" | "updatelog" | "memory" | "reaction" | "calculator";

const CANONICAL_ORIGIN = "https://www.gomcrazy.lol";
const DIFF_LABEL: Record<Difficulty, string> = { easy: "쉬움", normal: "보통", hard: "어려움" };
const DIFF_EMOJI: Record<Difficulty, string>  = { easy: "🟢", normal: "🟡", hard: "🔴" };

/* 난이도 자동 판별 */
function detectDifficulty(word: string): Difficulty {
  const isKorean = /[\uac00-\ud7a3]/.test(word);
  const len = word.length;
  if (isKorean) {
    if (len <= 3) return "easy";
    if (len <= 5) return "normal";
    return "hard";
  } else {
    if (len <= 4) return "easy";
    if (len <= 7) return "normal";
    return "hard";
  }
}

/* ============================================================
   모바일 감지 훅
   ============================================================ */
function useDeviceType() {
  const detect = () => {
    const touch = navigator.maxTouchPoints > 0 || "ontouchstart" in window;
    const narrow = window.innerWidth <= 768;
    return touch && narrow ? "mobile" : "desktop";
  };
  const [device, setDevice] = useState<"mobile" | "desktop">(detect);

  useEffect(() => {
    const handler = () => setDevice(detect());
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, []);

  return device;
}

/* ============================================================
   순위보드
   ============================================================ */
type LeaderboardEntry = {
  id?: string;
  nickname: string;
  score: number;
  wpm?: number;
  accuracy?: number;
  difficulty: string;
  date: string;
};

/* ============================================================
   푸터
   ============================================================ */
function Footer({ onGuide, onPrivacy, onUpdateLog, onHome }: {
  onGuide: () => void;
  onPrivacy: () => void;
  onUpdateLog: () => void;
  onHome: () => void;
}) {
  return (
    <footer className="g-footer">
      <div className="g-footer-links">
        <button className="g-footer-link" onClick={onHome}>🏠 홈으로</button>
        <span className="g-footer-sep">·</span>
        <button className="g-footer-link" onClick={onGuide}>📖 게임 설명</button>
        <span className="g-footer-sep">·</span>
        <button className="g-footer-link" onClick={onUpdateLog}>📝 업데이트 로그</button>
        <span className="g-footer-sep">·</span>
        <button className="g-footer-link" onClick={onPrivacy}>🔒 개인정보 처리방침</button>
      </div>
      <div className="g-footer-info">
        <p>© 2026 gomcrazy. All rights reserved.</p>
        <p>운영자: gomcrazy &nbsp;|&nbsp; 이메일: gomcrazy@kakao.com</p>
        <p>본 사이트는 타자 연습 및 속도 측정 서비스를 제공합니다.</p>
      </div>
    </footer>
  );
}

/* ============================================================
   사용자: 단어 제안 패널
   ============================================================ */
function UserSuggestPanel() {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [status, setStatus] = useState<{ msg: string; ok: boolean } | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    const words = text.split(/[\n,]+/).map(w => w.trim()).filter(w => w.length > 0);
    if (words.length === 0) { setStatus({ msg: "⚠ 단어를 입력하세요.", ok: false }); return; }
    setLoading(true); setStatus(null);
    try {
      const res = await fetch("/api/words/suggest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ words }),
      });
      const data = await res.json() as { success?: boolean; added?: number; duplicates?: number; error?: string };
      if (res.ok && data.success) {
        const dup = data.duplicates ? ` (이미 있는 단어 ${data.duplicates}개 제외)` : "";
        setStatus({ msg: `✅ ${data.added}개 단어를 제안했습니다!${dup}`, ok: true });
        setText("");
      } else {
        setStatus({ msg: `⚠ ${data.error ?? "제안 실패"}`, ok: false });
      }
    } catch { setStatus({ msg: "⚠ 서버 연결 실패", ok: false }); }
    finally { setLoading(false); }
  };

  return (
    <div className="g-collapsible-panel">
      <button className="g-collapsible-toggle" onClick={() => setOpen(o => !o)}>
        <span>💡 단어 제안하기</span>
        <span className="g-toggle-arrow">{open ? "▲" : "▼"}</span>
      </button>
      {open && (
        <div className="g-collapsible-body">
          <p className="g-upload-hint">
            추가됐으면 하는 단어를 제안하세요. 관리자가 검토 후 전체 사용자에게 적용합니다.<br />
            한 줄에 하나씩, 또는 쉼표로 구분해 입력하세요.
          </p>
          <textarea
            className="g-custom-textarea"
            placeholder={"프로그래밍\n알고리즘\nkeyboard\n..."}
            value={text}
            onChange={e => setText(e.target.value)}
            rows={4}
          />
          <button className="g-btn-apply g-btn-full" onClick={handleSubmit} disabled={loading}>
            {loading ? "제출 중..." : "제안 제출"}
          </button>
          {status && (
            <p className={`g-upload-status${!status.ok ? " g-upload-error" : ""}`}>{status.msg}</p>
          )}
        </div>
      )}
    </div>
  );
}

/* ============================================================
   관리자: 단어 제안 검토 & 승인 패널
   ============================================================ */
type Suggestion = { id: string; word: string; difficulty: Difficulty; submittedAt: string };

function AdminReviewPanel({ onApproved }: { onApproved: (words: string[]) => void }) {
  const [open, setOpen] = useState(false);
  const [adminKey, setAdminKey] = useState("");
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [status, setStatus] = useState<{ msg: string; ok: boolean } | null>(null);
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const loadSuggestions = async () => {
    if (!adminKey.trim()) { setStatus({ msg: "⚠ 관리자 키를 먼저 입력하세요.", ok: false }); return; }
    setLoading(true); setStatus(null);
    try {
      const res = await fetch("/api/words/suggestions", { headers: { "x-admin-key": adminKey } });
      const data = await res.json() as { suggestions?: Suggestion[]; error?: string };
      if (res.ok && data.suggestions) {
        setSuggestions(data.suggestions);
        setSelected(new Set(data.suggestions.map(s => s.id)));
        setLoaded(true);
      } else {
        setStatus({ msg: `⚠ ${data.error ?? "불러오기 실패"}`, ok: false });
      }
    } catch { setStatus({ msg: "⚠ 서버 연결 실패", ok: false }); }
    finally { setLoading(false); }
  };

  const toggleAll = (checked: boolean) =>
    setSelected(checked ? new Set(suggestions.map(s => s.id)) : new Set());

  const toggleOne = (id: string) =>
    setSelected(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });

  const handleApprove = async () => {
    if (selected.size === 0) { setStatus({ msg: "⚠ 적용할 단어를 하나 이상 선택하세요.", ok: false }); return; }
    setLoading(true); setStatus(null);
    try {
      const res = await fetch("/api/words/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-admin-key": adminKey },
        body: JSON.stringify({ ids: [...selected] }),
      });
      const data = await res.json() as { success?: boolean; count?: number; words?: string[]; error?: string };
      if (res.ok && data.success) {
        setStatus({ msg: `✅ ${data.count}개 단어가 즉시 적용됐습니다!`, ok: true });
        onApproved(data.words ?? []);
      } else { setStatus({ msg: `⚠ ${data.error ?? "적용 실패"}`, ok: false }); }
    } catch { setStatus({ msg: "⚠ 서버 연결 실패", ok: false }); }
    finally { setLoading(false); }
  };

  const handleClearApproved = async () => {
    if (!confirm("공용 단어를 초기화하고 기본 단어로 되돌릴까요?")) return;
    setLoading(true);
    try {
      const res = await fetch("/api/words", { method: "DELETE", headers: { "x-admin-key": adminKey } });
      const data = await res.json() as { success?: boolean; error?: string };
      if (res.ok && data.success) { setStatus({ msg: "✅ 공용 단어가 초기화됐습니다.", ok: true }); onApproved([]); }
      else { setStatus({ msg: `⚠ ${data.error ?? "초기화 실패"}`, ok: false }); }
    } catch { setStatus({ msg: "⚠ 서버 연결 실패", ok: false }); }
    finally { setLoading(false); }
  };

  const handleClearSuggestions = async () => {
    if (!confirm("제안 목록을 모두 삭제할까요?")) return;
    setLoading(true);
    try {
      const res = await fetch("/api/words/suggestions", { method: "DELETE", headers: { "x-admin-key": adminKey } });
      const data = await res.json() as { success?: boolean; error?: string };
      if (res.ok && data.success) {
        setSuggestions([]); setSelected(new Set()); setLoaded(false);
        setStatus({ msg: "✅ 제안 목록이 삭제됐습니다.", ok: true });
      } else { setStatus({ msg: `⚠ ${data.error ?? "삭제 실패"}`, ok: false }); }
    } catch { setStatus({ msg: "⚠ 서버 연결 실패", ok: false }); }
    finally { setLoading(false); }
  };

  const counts = suggestions.reduce(
    (acc, s) => { acc[s.difficulty]++; return acc; },
    { easy: 0, normal: 0, hard: 0 } as Record<Difficulty, number>
  );
  const selList = suggestions.filter(s => selected.has(s.id));
  const selCounts = selList.reduce(
    (acc, s) => { acc[s.difficulty]++; return acc; },
    { easy: 0, normal: 0, hard: 0 } as Record<Difficulty, number>
  );

  return (
    <div className="g-collapsible-panel g-admin-panel">
      <button className="g-collapsible-toggle g-admin-toggle-btn" onClick={() => setOpen(o => !o)}>
        <span>🛡 관리자 — 제안 단어 검토 &amp; 승인</span>
        <span className="g-toggle-arrow">{open ? "▲" : "▼"}</span>
      </button>
      {open && (
        <div className="g-collapsible-body">
          <p className="g-admin-desc">
            사용자들이 제안한 단어를 검토하고 선택한 단어만 <strong>전체 사용자</strong>에게 즉시 적용합니다.
          </p>
          <label className="g-upload-hint">관리자 키</label>
          <div className="g-rank-input-row">
            <input
              type="password" className="g-admin-key-input"
              placeholder="관리자 키 입력..."
              value={adminKey}
              onChange={e => setAdminKey(e.target.value)}
              onKeyDown={e => { if (e.key === "Enter") loadSuggestions(); }}
              autoComplete="off"
            />
            <button className="g-btn-rank-save" onClick={loadSuggestions} disabled={loading}>
              {loading ? "..." : "불러오기"}
            </button>
          </div>

          {loaded && (
            <>
              {suggestions.length === 0 ? (
                <p className="g-upload-hint" style={{ textAlign: "center", padding: "16px 0" }}>
                  아직 제안된 단어가 없습니다.
                </p>
              ) : (
                <>
                  <div className="g-suggestion-stats">
                    <span>전체 {suggestions.length}개</span>
                    <span className="g-stat-sep">·</span>
                    <span>{DIFF_EMOJI.easy} 쉬움 {counts.easy}</span>
                    <span>{DIFF_EMOJI.normal} 보통 {counts.normal}</span>
                    <span>{DIFF_EMOJI.hard} 어려움 {counts.hard}</span>
                  </div>
                  <label className="g-select-all">
                    <input type="checkbox" checked={selected.size === suggestions.length}
                      onChange={e => toggleAll(e.target.checked)} />
                    <span>전체 선택 ({selected.size}/{suggestions.length})</span>
                  </label>
                  <div className="g-suggestion-list">
                    {(["easy", "normal", "hard"] as Difficulty[]).map(diff => {
                      const group = suggestions.filter(s => s.difficulty === diff);
                      if (group.length === 0) return null;
                      return (
                        <div key={diff} className="g-suggestion-group">
                          <p className="g-suggestion-group-title">
                            {DIFF_EMOJI[diff]} {DIFF_LABEL[diff]} ({group.length}개)
                          </p>
                          <div className="g-suggestion-chips">
                            {group.map(s => (
                              <label key={s.id}
                                className={`g-suggestion-chip g-chip-${diff}${selected.has(s.id) ? " g-chip-checked" : ""}`}>
                                <input type="checkbox" checked={selected.has(s.id)} onChange={() => toggleOne(s.id)} />
                                <span>{s.word}</span>
                              </label>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  {selected.size > 0 && (
                    <div className="g-approve-summary">
                      <p className="g-upload-hint">
                        선택: {selected.size}개
                        &nbsp;({DIFF_EMOJI.easy}{selCounts.easy}
                        &nbsp;{DIFF_EMOJI.normal}{selCounts.normal}
                        &nbsp;{DIFF_EMOJI.hard}{selCounts.hard})
                      </p>
                      <button className="g-btn-approve g-btn-full" onClick={handleApprove} disabled={loading}>
                        {loading ? "적용 중..." : `✅ 선택한 ${selected.size}개 전체 적용`}
                      </button>
                    </div>
                  )}
                  <div className="g-upload-actions" style={{ marginTop: 8 }}>
                    <button className="g-btn-clear-rank" onClick={handleClearSuggestions} disabled={loading}>
                      제안 목록 초기화
                    </button>
                    <button className="g-btn-clear-rank" onClick={handleClearApproved} disabled={loading}>
                      공용 단어 초기화
                    </button>
                  </div>
                </>
              )}
            </>
          )}
          {status && (
            <p className={`g-upload-status${!status.ok ? " g-upload-error" : ""}`}>{status.msg}</p>
          )}
        </div>
      )}
    </div>
  );
}

/* ============================================================
   게임 페이지
   ============================================================ */
function GamePage({ onGuide, onPrivacy, onUpdateLog, onHome }: { onGuide: () => void; onPrivacy: () => void; onUpdateLog: () => void; onHome: () => void }) {
  const device = useDeviceType();
  const isMobile = device === "mobile";

  const [difficulty, setDifficulty] = useState<Difficulty>("easy");
  const [phase, setPhase] = useState<"idle" | "playing" | "gameover">("idle");
  const [currentWord, setCurrentWord] = useState("시작을 눌러주세요");
  const [input, setInput] = useState("");
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => parseInt(localStorage.getItem("typingHighScore") || "0", 10));
  const [timeLeft, setTimeLeft] = useState(60);
  const [feedback, setFeedback] = useState<"" | "correct" | "wrong">("");
  const [wordAnim, setWordAnim] = useState(false);
  const [serverWordList, setServerWordList] = useState<string[]>([]);
  const [inputFocused, setInputFocused] = useState(false);

  const totalAttemptsRef   = useRef(0);
  const correctAttemptsRef = useRef(0);
  const totalCharsRef      = useRef(0);
  const [finalStats, setFinalStats] = useState({ accuracy: 0, total: 0, wpm: 0, cpm: 0 });
  const finalScoreRef      = useRef(0);
  const finalDiffRef       = useRef<Difficulty>("easy");

  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [nicknameInput, setNicknameInput] = useState("");
  const [rankSaved, setRankSaved] = useState(false);

  const nicknameRef = useRef<HTMLInputElement>(null);
  const timerRef    = useRef<ReturnType<typeof setInterval> | null>(null);
  const inputRef    = useRef<HTMLInputElement>(null);
  const wordRef     = useRef(currentWord);
  wordRef.current   = currentWord;

  /* 서버 승인 단어 로드 */
  useEffect(() => {
    fetch("/api/words")
      .then(r => r.json())
      .then((data: { words?: string[] }) => {
        if (Array.isArray(data.words) && data.words.length >= 5) setServerWordList(data.words);
      })
      .catch(() => {});
  }, []);

  /* 서버 순위보드 로드 */
  const fetchLeaderboard = useCallback(() => {
    fetch("/api/leaderboard?game=typing")
      .then(r => r.json())
      .then((data: { leaderboard?: LeaderboardEntry[] }) => {
        if (Array.isArray(data.leaderboard)) setLeaderboard(data.leaderboard);
      })
      .catch(() => {});
  }, []);

  useEffect(() => { fetchLeaderboard(); }, [fetchLeaderboard]);

  const wordSource = serverWordList.length >= 5 ? "server" : "default";
  const sourceLabel = wordSource === "server"
    ? `🌐 공용 단어 ${serverWordList.length}개`
    : "📚 기본 단어";

  const getRandomWord = useCallback((prev: string) => {
    const list = serverWordList.length >= 5 ? serverWordList : WORD_LIST[difficulty];
    let word: string;
    do { word = list[Math.floor(Math.random() * list.length)]; }
    while (word === prev && list.length > 1);
    return word;
  }, [difficulty, serverWordList]);

  const showNewWord = useCallback((prev: string) => {
    const next = getRandomWord(prev);
    setCurrentWord(next);
    setWordAnim(false);
    requestAnimationFrame(() => setWordAnim(true));
    /* 모바일: 단어 바뀔 때 input 포커스 유지 */
    if (isMobile) setTimeout(() => inputRef.current?.focus(), 50);
  }, [getRandomWord, isMobile]);

  const startGame = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    totalAttemptsRef.current = 0; correctAttemptsRef.current = 0;
    totalCharsRef.current = 0; finalScoreRef.current = 0;
    finalDiffRef.current = difficulty;
    setScore(0); setTimeLeft(60); setInput(""); setFeedback("");
    setNicknameInput(""); setRankSaved(false); setPhase("playing");
    const firstWord = getRandomWord("");
    setCurrentWord(firstWord); setWordAnim(true);
    setTimeout(() => inputRef.current?.focus(), 80);
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) { clearInterval(timerRef.current!); timerRef.current = null; return 0; }
        return prev - 1;
      });
    }, 1000);
  }, [getRandomWord, difficulty]);

  useEffect(() => {
    if (phase === "playing" && timeLeft === 0) {
      setPhase("gameover"); setInput("");
      const correct = correctAttemptsRef.current;
      const total   = totalAttemptsRef.current;
      const chars   = totalCharsRef.current;
      const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;
      setFinalStats({ accuracy, total, wpm: correct, cpm: chars });
      setHighScore(prev => {
        const newHigh = Math.max(prev, score);
        localStorage.setItem("typingHighScore", String(newHigh));
        return newHigh;
      });
      finalScoreRef.current = score;
      finalDiffRef.current  = difficulty;
      setTimeout(() => nicknameRef.current?.focus(), 150);
    }
  }, [timeLeft, phase, score, difficulty]);

  const submitToLeaderboard = async () => {
    const nick = nicknameInput.trim();
    if (!nick) { nicknameRef.current?.focus(); return; }
    try {
      const res = await fetch("/api/leaderboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          game: "typing",
          nickname: nick,
          score: finalScoreRef.current,
          wpm: finalStats.wpm,
          accuracy: finalStats.accuracy,
          difficulty: finalDiffRef.current,
        }),
      });
      if (res.ok) { setRankSaved(true); fetchLeaderboard(); }
    } catch { setRankSaved(true); }
  };

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (phase !== "playing") return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      const typed = input.trim();
      if (!typed) return;
      totalAttemptsRef.current++;
      if (typed === wordRef.current) {
        correctAttemptsRef.current++;
        totalCharsRef.current += wordRef.current.length;
        setScore(s => s + 1);
        setFeedback("correct");
        setInput("");
        showNewWord(wordRef.current);
      } else {
        setFeedback("wrong");
        setInput("");
      }
      setTimeout(() => setFeedback(""), 650);
    }
  }, [phase, input, showNewWord]);

  const inputBorderColor = input.length === 0
    ? undefined
    : currentWord.startsWith(input) ? "var(--g-success)" : "var(--g-error)";
  const timerDanger = phase === "playing" && timeLeft <= 5;

  /* 모바일: 단어 디스플레이 탭 → input 포커스 */
  const handleWordDisplayTap = () => {
    if (phase === "playing") inputRef.current?.focus();
  };

  return (
    <div className={`g-page${isMobile ? " g-mobile" : " g-desktop"}`}>
      <AdBanner position="top" />
      <div className="g-container">

        {/* 헤더 */}
        <header className="g-header">
          <h1 className="g-title">⌨️ 타자 연습</h1>
          {!isMobile && <p className="g-subtitle">얼마나 빠르게 입력할 수 있을까요?</p>}
          <div className="g-header-badges">
            <span className={`g-word-source-badge${wordSource === "server" ? " g-badge-server" : ""}`}>
              {sourceLabel}
            </span>
            <span className={`g-device-badge g-device-${device}`}>
              {isMobile ? "📱 모바일" : "🖥 PC"}
            </span>
          </div>
        </header>

        {/* 점수판 */}
        <div className="g-scoreboard">
          <div className="g-score-item">
            <span className="g-score-label">남은 시간</span>
            <span className={`g-score-value${timerDanger ? " g-danger" : ""}`}>{timeLeft}</span>
          </div>
          <div className="g-score-item">
            <span className="g-score-label">현재 점수</span>
            <span className="g-score-value">{score}</span>
          </div>
          <div className="g-score-item">
            <span className="g-score-label">최고 점수</span>
            <span className="g-score-value">{highScore}</span>
          </div>
        </div>

        {/* 난이도 선택 (기본 단어일 때만, idle/gameover) */}
        {phase !== "playing" && wordSource === "default" && (
          <div className="g-difficulty-section">
            <p className="g-difficulty-label">난이도 선택</p>
            <div className="g-difficulty-buttons">
              {(["easy", "normal", "hard"] as Difficulty[]).map(d => (
                <button key={d}
                  onClick={() => setDifficulty(d)}
                  className={[
                    "g-diff-btn",
                    d === difficulty ? "g-active" : "",
                    d === "hard" ? "g-hard-unlocked" : "",
                  ].filter(Boolean).join(" ")}
                >
                  {d === "easy" && "쉬움"}
                  {d === "normal" && "보통"}
                  {d === "hard" && "어려움 ⚡"}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 게임 영역 */}
        <div className="g-game-area">
          <div
            className={`g-word-display${feedback === "correct" ? " g-flash-correct" : ""}${feedback === "wrong" ? " g-flash-wrong" : ""}`}
            onClick={handleWordDisplayTap}
          >
            <span className={`g-current-word${wordAnim ? " g-word-anim" : ""}`}>{currentWord}</span>
          </div>

          {/* 모바일 힌트 */}
          {isMobile && phase === "playing" && (
            <p className={`g-mobile-hint${inputFocused ? " g-mobile-hint-active" : ""}`}>
              {inputFocused ? "입력 중..." : "👆 단어를 탭하거나 아래에 입력하세요"}
            </p>
          )}

          <input
            ref={inputRef} type="text"
            className="g-word-input"
            inputMode="text"
            enterKeyHint="done"
            placeholder={phase === "playing"
              ? (isMobile ? "여기에 입력하고 Enter..." : "단어를 입력하고 Enter 또는 Space...")
              : "게임을 시작하세요"}
            value={input}
            onChange={e => phase === "playing" && setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={() => setInputFocused(true)}
            onBlur={() => setInputFocused(false)}
            disabled={phase !== "playing"}
            autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false}
            style={{ borderColor: phase === "playing" ? inputBorderColor : undefined }}
          />
          <div className={`g-feedback${feedback ? ` g-feedback-${feedback}` : ""}`}>
            {feedback === "correct" && "✓ 정답!"}
            {feedback === "wrong" && "✗ 틀렸습니다"}
          </div>
        </div>

        {/* 시작 버튼 */}
        {phase === "idle" && (
          <button className="g-btn-start" onClick={startGame}>게임 시작</button>
        )}

        {/* 게임 종료 */}
        {phase === "gameover" && (
          <div className="g-gameover">
            <h2>게임 종료!</h2>
            <p className="g-final-score-text">최종 점수: <strong>{finalScoreRef.current}</strong></p>
            <p className="g-highscore-text">
              {finalScoreRef.current >= highScore && finalScoreRef.current > 0
                ? "🏆 새로운 최고 기록!"
                : `최고 기록: ${highScore}점`}
            </p>
            <div className="g-premium-stats">
              <h3>상세 통계</h3>
              <div className="g-stats-grid">
                <div className="g-stat-item">
                  <span className="g-stat-label">정확도</span>
                  <span className="g-stat-value">{finalStats.accuracy}%</span>
                </div>
                <div className="g-stat-item">
                  <span className="g-stat-label">총 시도</span>
                  <span className="g-stat-value">{finalStats.total}</span>
                </div>
                <div className="g-stat-item">
                  <span className="g-stat-label">WPM</span>
                  <span className="g-stat-value">{finalStats.wpm}</span>
                </div>
                <div className="g-stat-item">
                  <span className="g-stat-label">CPM</span>
                  <span className="g-stat-value">{finalStats.cpm}</span>
                </div>
              </div>
            </div>
            {!rankSaved ? (
              <div className="g-rank-submit">
                <p className="g-rank-submit-label">🏅 순위보드에 기록할까요?</p>
                <div className="g-rank-input-row">
                  <input
                    ref={nicknameRef} type="text" className="g-nickname-input"
                    placeholder="닉네임 입력..." value={nicknameInput}
                    onChange={e => setNicknameInput(e.target.value)}
                    onKeyDown={e => { if (e.key === "Enter") submitToLeaderboard(); }}
                    maxLength={12} autoComplete="off"
                  />
                  <button className="g-btn-rank-save" onClick={submitToLeaderboard}>등록</button>
                </div>
                <button className="g-btn-skip" onClick={() => setPhase("idle")}>건너뛰기</button>
              </div>
            ) : (
              <div className="g-rank-saved">
                <p className="g-rank-saved-msg">✅ 순위보드에 등록됐습니다!</p>
                <button className="g-btn-start" onClick={() => setPhase("idle")}>순위 확인하기</button>
              </div>
            )}
            <button className="g-btn-start" style={{ marginTop: 8 }} onClick={startGame}>다시 시작하기</button>
          </div>
        )}

        {/* 순위보드 */}
        {phase === "idle" && (
          <div className="g-leaderboard">
            <h3 className="g-leaderboard-title">🏆 전체 순위보드</h3>
            <div className="g-leaderboard-table">
              <div className="g-lb-header">
                <span className="g-lb-rank">순위</span>
                <span className="g-lb-nick">닉네임</span>
                <span className="g-lb-diff">난이도</span>
                <span className="g-lb-score">점수</span>
                <span className="g-lb-date">날짜</span>
              </div>
              {leaderboard.length === 0 ? (
                <p className="g-lb-empty">아직 등록된 순위가 없습니다.<br/>첫 번째 도전자가 되어보세요!</p>
              ) : leaderboard.map((entry, i) => (
                <div key={i}
                  className={`g-lb-row${i === 0 ? " g-lb-gold" : i === 1 ? " g-lb-silver" : i === 2 ? " g-lb-bronze" : ""}`}
                >
                  <span className="g-lb-rank">
                    {i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `${i + 1}`}
                  </span>
                  <span className="g-lb-nick">{entry.nickname}</span>
                  <span className="g-lb-diff">{DIFF_LABEL[entry.difficulty as Difficulty] ?? entry.difficulty}</span>
                  <span className="g-lb-score">{entry.score}</span>
                  <span className="g-lb-date">{entry.date}</span>
                </div>
              ))}
            </div>
            <button className="g-btn-clear-rank"
              onClick={async () => {
                const key = window.prompt("🔑 관리자 키를 입력하세요:");
                if (!key) return;
                if (!confirm("순위보드를 초기화할까요?")) return;
                try {
                  const res = await fetch("/api/leaderboard?game=typing", {
                    method: "DELETE",
                    headers: { "x-admin-key": key },
                  });
                  if (res.ok) { setLeaderboard([]); }
                  else { alert("⚠ 관리자 키가 올바르지 않습니다."); }
                } catch {
                  alert("⚠ 서버 연결 실패. 잠시 후 다시 시도해 주세요.");
                }
              }}
            >순위 초기화</button>
          </div>
        )}

        {/* 단어 제안 & 관리자 패널 */}
        <UserSuggestPanel />
        <AdminReviewPanel onApproved={words => setServerWordList(words)} />

      </div>

      <AdBanner position="bottom" />
      <Footer onGuide={onGuide} onPrivacy={onPrivacy} onUpdateLog={onUpdateLog} onHome={onHome} />
    </div>
  );
}

/* ============================================================
   루트 앱
   ============================================================ */
export default function App() {
  const [page, setPage] = useState<Page>(() => {
    const pathname = window.location.pathname.replace(/\/+$/, "") || "/";
    if (pathname === "/typing-calculator") return "calculator";
    return new URLSearchParams(window.location.search).get("game") === "reaction" ? "reaction" : "home";
  });

  useEffect(() => {
    const isCalculator = page === "calculator";
    const metadata = isCalculator
      ? {
          title: "한글 타수·글자수 계산기 | 실시간 CPM 타임어택",
          description: "한글 글자수, 단어수, 줄수, UTF-8 바이트를 실시간 계산하고 30초·60초 타임어택으로 타수와 정확도를 기록해 보세요.",
          url: `${CANONICAL_ORIGIN}/typing-calculator`,
        }
      : {
          title: "타자 연습 게임 | gomcrazy",
          description: "60초 타자 연습, 기억력 카드, 반응속도 테스트를 한곳에서 즐기고 기록을 확인해 보세요.",
          url: `${CANONICAL_ORIGIN}/`,
        };

    document.title = metadata.title;
    const metaEntries: Array<[string, string, string]> = [
      ["name", "description", metadata.description],
      ["property", "og:title", metadata.title],
      ["property", "og:description", metadata.description],
      ["property", "og:url", metadata.url],
      ["property", "og:type", "website"],
      ["property", "og:image", `${CANONICAL_ORIGIN}/opengraph.jpg`],
      ["name", "twitter:card", "summary_large_image"],
      ["name", "twitter:title", metadata.title],
      ["name", "twitter:description", metadata.description],
      ["name", "twitter:image", `${CANONICAL_ORIGIN}/opengraph.jpg`],
    ];

    for (const [attribute, name, content] of metaEntries) {
      let tag = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${name}"]`);
      if (!tag) {
        tag = document.createElement("meta");
        tag.setAttribute(attribute, name);
        document.head.appendChild(tag);
      }
      tag.content = content;
    }

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    canonical.href = metadata.url;
  }, [page]);

  if (page === "calculator") return <KoreanTypingCalculatorPage />;
  if (page === "guide")     return <GuidePage     onBack={() => setPage("home")} />;
  if (page === "privacy")   return <PrivacyPage   onBack={() => setPage("home")} />;
  if (page === "updatelog") return <UpdateLogPage onBack={() => setPage("home")} />;
  if (page === "memory")    return <MemoryGamePage onBack={() => setPage("home")} />;
  if (page === "reaction")  return (
    <ReactionTestPage
      onBack={() => {
        const url = new URL(window.location.href);
        url.searchParams.delete("game");
        window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
        setPage("home");
      }}
    />
  );
  if (page === "game")      return (
    <GamePage
      onGuide={() => setPage("guide")}
      onPrivacy={() => setPage("privacy")}
      onUpdateLog={() => setPage("updatelog")}
      onHome={() => setPage("home")}
    />
  );
  return (
    <HomeScreen
      onTyping={() => setPage("game")}
      onMemory={() => setPage("memory")}
      onReaction={() => setPage("reaction")}
      onGuide={() => setPage("guide")}
      onPrivacy={() => setPage("privacy")}
      onUpdateLog={() => setPage("updatelog")}
    />
  );
}
