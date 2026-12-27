import { createInsertSchema } from "drizzle-zod";
import { bigint, integer, pgTable, text, varchar } from "drizzle-orm/pg-core";
import { z } from "zod/v4";

export const typingLeaderboardTable = pgTable("typing_leaderboard", {
  id: bigint("id", { mode: "number" }).primaryKey(),
  nickname: varchar("nickname", { length: 20 }).notNull(),
  score: integer("score").notNull(),
  wpm: integer("wpm").notNull(),
  accuracy: integer("accuracy").notNull(),
  difficulty: text("difficulty").notNull(),
  date: text("date").notNull(),
});

export const memoryLeaderboardTable = pgTable("memory_leaderboard", {
  id: bigint("id", { mode: "number" }).primaryKey(),
  nickname: varchar("nickname", { length: 20 }).notNull(),
  moves: integer("moves").notNull(),
  time: integer("time").notNull(),
  difficulty: text("difficulty").notNull(),
  date: text("date").notNull(),
});

export const insertTypingLeaderboardSchema = createInsertSchema(
  typingLeaderboardTable,
);
export const insertMemoryLeaderboardSchema = createInsertSchema(
  memoryLeaderboardTable,
);

export type InsertTypingLeaderboard = z.infer<
  typeof insertTypingLeaderboardSchema
>;
export type TypingLeaderboard = typeof typingLeaderboardTable.$inferSelect;
export type InsertMemoryLeaderboard = z.infer<
  typeof insertMemoryLeaderboardSchema
>;
export type MemoryLeaderboard = typeof memoryLeaderboardTable.$inferSelect;
