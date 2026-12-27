import { Router } from "express";
import pg from "pg";

const { Pool } = pg;

const pool = new Pool({ connectionString: process.env["DATABASE_URL"] });

const ADMIN_KEY = process.env["ADMIN_KEY"] || "";

function isAdmin(req: import("express").Request): boolean {
  return !!ADMIN_KEY && req.headers["x-admin-key"] === ADMIN_KEY;
}

const router = Router();

/* GET /api/leaderboard?game=typing|memory&period=today|week|all */
router.get("/leaderboard", async (req, res) => {
  const game   = req.query["game"]   === "memory" ? "memory" : "typing";
  const period = String(req.query["period"] || "all");
  const table  = game === "memory" ? "memory_leaderboard" : "typing_leaderboard";

  let sinceMs = 0;
  if (period === "today") sinceMs = Date.now() - 86_400_000;
  else if (period === "week") sinceMs = Date.now() - 604_800_000;

  try {
    let rows;
    if (game === "memory") {
      const q = sinceMs
        ? `SELECT * FROM ${table} WHERE id >= $1 ORDER BY moves ASC, time ASC LIMIT 50`
        : `SELECT * FROM ${table} ORDER BY moves ASC, time ASC LIMIT 50`;
      const result = sinceMs
        ? await pool.query(q, [sinceMs.toString()])
        : await pool.query(q);
      rows = result.rows;
    } else {
      const q = sinceMs
        ? `SELECT * FROM ${table} WHERE id >= $1 ORDER BY score DESC LIMIT 50`
        : `SELECT * FROM ${table} ORDER BY score DESC LIMIT 50`;
      const result = sinceMs
        ? await pool.query(q, [sinceMs.toString()])
        : await pool.query(q);
      rows = result.rows;
    }
    res.json({ leaderboard: rows });
  } catch (err) {
    console.error("leaderboard GET error", err);
    res.status(500).json({ error: "DB 오류" });
  }
});

/* POST /api/leaderboard — 점수 등록 */
router.post("/leaderboard", async (req, res) => {
  const body     = req.body as Record<string, unknown>;
  const game     = body["game"] === "memory" ? "memory" : "typing";
  const nickname = String(body["nickname"] || "").trim().slice(0, 20);

  if (!nickname) {
    res.status(400).json({ error: "nickname은 필수입니다." });
    return;
  }

  const id   = Date.now();
  const date = new Date().toLocaleDateString("ko-KR");

  try {
    if (game === "memory") {
      const moves = Math.max(0, Math.floor(Number(body["moves"]) || 0));
      const time  = Math.max(0, Math.floor(Number(body["time"])  || 0));
      const diff  = String(body["difficulty"] || "normal");

      await pool.query(
        `INSERT INTO memory_leaderboard (id, nickname, moves, time, difficulty, date)
         VALUES ($1,$2,$3,$4,$5,$6)
         ON CONFLICT (id) DO NOTHING`,
        [id, nickname, moves, time, diff, date]
      );

      const ranked = await pool.query(
        `SELECT *, RANK() OVER (ORDER BY moves ASC, time ASC) AS rank
         FROM memory_leaderboard`
      );
      const myRank = ranked.rows.find(r => Number(r.id) === id)?.rank ?? null;
      const entry  = { id: id.toString(), nickname, moves, time, difficulty: diff, date };
      res.json({ success: true, entry, rank: myRank });

    } else {
      const score    = Number(body["score"]);
      if (isNaN(score)) {
        res.status(400).json({ error: "score는 필수입니다." });
        return;
      }
      const wpm      = Math.max(0, Math.floor(Number(body["wpm"])      || 0));
      const accuracy = Math.min(100, Math.max(0, Math.floor(Number(body["accuracy"]) || 0)));
      const diff     = String(body["difficulty"] || "easy");

      await pool.query(
        `INSERT INTO typing_leaderboard (id, nickname, score, wpm, accuracy, difficulty, date)
         VALUES ($1,$2,$3,$4,$5,$6,$7)
         ON CONFLICT (id) DO NOTHING`,
        [id, nickname, Math.max(0, Math.floor(score)), wpm, accuracy, diff, date]
      );

      const ranked = await pool.query(
        `SELECT *, RANK() OVER (ORDER BY score DESC) AS rank
         FROM typing_leaderboard`
      );
      const myRank = ranked.rows.find(r => Number(r.id) === id)?.rank ?? null;
      const entry  = { id: id.toString(), nickname, score: Math.max(0, Math.floor(score)), wpm, accuracy, difficulty: diff, date };
      res.json({ success: true, entry, rank: myRank });
    }
  } catch (err) {
    console.error("leaderboard POST error", err);
    res.status(500).json({ error: "DB 저장 오류" });
  }
});

/* DELETE /api/leaderboard?game=typing|memory — 관리자 전용 */
router.delete("/leaderboard", async (req, res) => {
  if (!isAdmin(req)) {
    res.status(401).json({ error: "관리자 키가 올바르지 않습니다." });
    return;
  }
  const game  = req.query["game"] === "memory" ? "memory" : "typing";
  const table = game === "memory" ? "memory_leaderboard" : "typing_leaderboard";
  try {
    await pool.query(`DELETE FROM ${table}`);
    res.json({ success: true });
  } catch (err) {
    console.error("leaderboard DELETE error", err);
    res.status(500).json({ error: "DB 오류" });
  }
});

export default router;
