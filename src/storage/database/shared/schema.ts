import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, numeric, jsonb, index, serial } from "drizzle-orm/pg-core";

export const healthCheck = pgTable("health_check", {
  id: serial().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow(),
});

export const projects = pgTable(
  "projects",
  {
    id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
    name: varchar("name", { length: 200 }).notNull(),
    description: text("description").notNull(),
    industry: varchar("industry", { length: 100 }),
    stage: varchar("stage", { length: 50 }),
    team_info: text("team_info"),
    business_model: text("business_model"),
    competitive_advantage: text("competitive_advantage"),
    financial_info: text("financial_info"),
    target_market: text("target_market"),
    current_status: varchar("current_status", { length: 50 }).default("draft"),
    created_at: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updated_at: timestamp("updated_at", { withTimezone: true }),
  },
  (table) => [
    index("projects_created_at_idx").on(table.created_at),
    index("projects_current_status_idx").on(table.current_status),
  ]
);

export const evaluations = pgTable(
  "evaluations",
  {
    id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
    project_id: varchar("project_id", { length: 36 }).notNull().references(() => projects.id, { onDelete: "cascade" }),
    model_used: varchar("model_used", { length: 100 }).notNull(),
    dimension_scores: jsonb("dimension_scores").notNull(),
    overall_score: numeric("overall_score", { precision: 5, scale: 2 }).notNull(),
    verdict_level: varchar("verdict_level", { length: 10 }).notNull(),
    verdict_text: text("verdict_text").notNull(),
    detailed_report: text("detailed_report"),
    created_at: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("evaluations_project_id_idx").on(table.project_id),
    index("evaluations_created_at_idx").on(table.created_at),
  ]
);
