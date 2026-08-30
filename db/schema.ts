import { integer, pgTable, text } from "drizzle-orm/pg-core";

export const ideas = pgTable("ideas", {
  id: text("id").primaryKey(),
  idea: text("idea").notNull(),
  character: text("character").notNull().default(""),
  problem: text("problem").notNull().default(""),
  theme: text("theme").notNull().default(""),
  pillar: text("pillar").notNull().default(""),
  promise: text("promise").notNull().default(""),
  hypothesis: text("hypothesis").notNull().default(""),
  priority: text("priority").notNull().default(""),
  status: text("status").notNull().default("NÃO TESTADO"),
  position: integer("position").notNull(),
});
