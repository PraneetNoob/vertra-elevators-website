import { sqliteTable, text, integer, index } from "drizzle-orm/sqlite-core";
export const enquiries = sqliteTable("enquiries", {
  id: text("id").primaryKey(),
  request_id: text("request_id").notNull().unique(),
  reference: text("reference").notNull().unique(),
  created_at: text("created_at").notNull(),
  details_json: text("details_json").notNull(),
  plan_key: text("plan_key").notNull(),
  plan_name: text("plan_name").notNull(),
  plan_type: text("plan_type").notNull(),
  status: text("status").notNull().default("New"),
}, t => [index("enquiries_created").on(t.created_at)]);
export const submissionLimits = sqliteTable("submission_limits", {
  key: text("key").primaryKey(),
  count: integer("count").notNull(),
  expires_at: text("expires_at").notNull(),
});
