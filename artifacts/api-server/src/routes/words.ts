import { Router } from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR        = path.resolve(__dirname, "../../data");
const APPROVED_FILE   = path.join(DATA_DIR, "words.json");
const SUGGESTIONS_FILE = path.join(DATA_DIR, "suggestions.json");

const ADMIN_KEY = process.env["ADMIN_KEY"] || "";

/* ── 파일 읽기/쓰기 헬퍼 ─────────────────────── */
function readJson<T>(file: string, fallback: T): T {
  try {
    const raw = fs.readFileSync(file, "utf-8");
    return JSON.parse(raw) as T;
  } catch { return fallback; }
}
function writeJson(file: string, data: unknown): void {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(file, JSON.stringify(data, null, 2), "utf-8");
}

/* ── 난이도 자동 판별 ─────────────────────────── */
function detectDifficulty(word: string): "easy" | "normal" | "hard" {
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

export type Suggestion = {
  id: string;
  word: string;
  difficulty: "easy" | "normal" | "hard";
  submittedAt: string;
};

function isAdmin(req: import("express").Request): boolean {
  return !!ADMIN_KEY && req.headers["x-admin-key"] === ADMIN_KEY;
}

const router = Router();

/* ── GET /api/words — 승인된 단어 목록 (공개) ─── */
router.get("/words", (_req, res) => {
  const words = readJson<string[]>(APPROVED_FILE, []);
  res.json({ words, count: words.length });
});

/* ── DELETE /api/words — 승인 단어 초기화 (관리자) */
router.delete("/words", (req, res) => {
  if (!isAdmin(req)) { res.status(401).json({ error: "관리자 키가 올바르지 않습니다." }); return; }
  writeJson(APPROVED_FILE, []);
  res.json({ success: true });
});

/* ── POST /api/words/suggest — 사용자 단어 제안 ─ */
router.post("/words/suggest", (req, res) => {
  const { words } = req.body as { words?: unknown };
  if (!Array.isArray(words)) { res.status(400).json({ error: "words 배열이 필요합니다." }); return; }

  const cleaned: string[] = (words as unknown[])
    .map(w => (typeof w === "string" ? w.trim() : ""))
    .filter(w => w.length > 0 && w.length <= 30);

  if (cleaned.length === 0) { res.status(400).json({ error: "유효한 단어가 없습니다." }); return; }

  const existing = readJson<Suggestion[]>(SUGGESTIONS_FILE, []);
  const existingWords = new Set(existing.map(s => s.word.toLowerCase()));

  const newEntries: Suggestion[] = cleaned
    .filter(w => !existingWords.has(w.toLowerCase()))
    .map(word => ({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      word,
      difficulty: detectDifficulty(word),
      submittedAt: new Date().toISOString(),
    }));

  if (newEntries.length === 0) { res.status(409).json({ error: "이미 제안된 단어들입니다." }); return; }

  writeJson(SUGGESTIONS_FILE, [...existing, ...newEntries]);
  res.json({ success: true, added: newEntries.length, duplicates: cleaned.length - newEntries.length });
});

/* ── GET /api/words/suggestions — 제안 목록 조회 (관리자) ─ */
router.get("/words/suggestions", (req, res) => {
  if (!isAdmin(req)) { res.status(401).json({ error: "관리자 키가 올바르지 않습니다." }); return; }
  const suggestions = readJson<Suggestion[]>(SUGGESTIONS_FILE, []);
  res.json({ suggestions, count: suggestions.length });
});

/* ── POST /api/words/approve — 선택 단어 승인 적용 (관리자) ─ */
router.post("/words/approve", (req, res) => {
  if (!isAdmin(req)) { res.status(401).json({ error: "관리자 키가 올바르지 않습니다." }); return; }

  const { ids } = req.body as { ids?: unknown };
  if (!Array.isArray(ids)) { res.status(400).json({ error: "ids 배열이 필요합니다." }); return; }

  const suggestions = readJson<Suggestion[]>(SUGGESTIONS_FILE, []);
  const selected = suggestions.filter(s => (ids as string[]).includes(s.id));

  if (selected.length === 0) { res.status(400).json({ error: "선택된 단어가 없습니다." }); return; }

  writeJson(APPROVED_FILE, selected.map(s => s.word));
  res.json({ success: true, count: selected.length, words: selected.map(s => s.word) });
});

/* ── DELETE /api/words/suggestions — 제안 전체 초기화 (관리자) ─ */
router.delete("/words/suggestions", (req, res) => {
  if (!isAdmin(req)) { res.status(401).json({ error: "관리자 키가 올바르지 않습니다." }); return; }
  writeJson(SUGGESTIONS_FILE, []);
  res.json({ success: true });
});

export default router;
