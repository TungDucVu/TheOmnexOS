import { relations } from "drizzle-orm";
import {
  boolean,
  index,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const workspaces = pgTable(
  "workspaces",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id").notNull(),
    name: text("name").notNull(),
    toneOfVoice: text("tone_of_voice")
      .notNull()
      .default("Direct, concise, solution-first"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("idx_workspaces_user_id").on(table.userId)]
);

export const knowledgeItems = pgTable(
  "knowledge_items",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspaces.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    content: text("content").notNull(),
    sourceType: text("source_type").notNull().default("note"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("idx_knowledge_items_workspace_id").on(table.workspaceId)]
);

export const tasks = pgTable(
  "tasks",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspaces.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    dueDate: text("due_date"),
    priority: text("priority").notNull().default("medium"),
    status: text("status").notNull().default("todo"),
    sourceSnippet: text("source_snippet"),
    isAiSuggested: boolean("is_ai_suggested").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("idx_tasks_workspace_status").on(table.workspaceId, table.status),
  ]
);

export const ghostTaskCandidates = pgTable(
  "ghost_task_candidates",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspaces.id, { onDelete: "cascade" }),
    sourceId: uuid("source_id").references(() => knowledgeItems.id, {
      onDelete: "set null",
    }),
    acceptedTaskId: uuid("accepted_task_id").references(() => tasks.id, {
      onDelete: "set null",
    }),
    itemType: text("item_type").notNull().default("task"),
    title: text("title").notNull(),
    originalTitle: text("original_title").notNull(),
    owner: text("owner"),
    dueDate: text("due_date"),
    rawDeadlineText: text("raw_deadline_text"),
    normalizedDueIso: text("normalized_due_iso"),
    deadlineCertainty: text("deadline_certainty").notNull().default("none"),
    isConditional: boolean("is_conditional").notNull().default(false),
    conditionTrigger: text("condition_trigger"),
    confidence: text("confidence").notNull().default("medium"),
    confidenceReason: text("confidence_reason"),
    evidenceVerified: boolean("evidence_verified").notNull().default(true),
    priority: text("priority").notNull().default("medium"),
    sourceSnippet: text("source_snippet").notNull(),
    originalSnippet: text("original_snippet").notNull(),
    reviewStatus: text("review_status").notNull().default("pending"),
    dismissReason: text("dismiss_reason"),
    userEdited: boolean("user_edited").notNull().default(false),
    fingerprint: text("fingerprint").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("idx_ghost_candidates_workspace_source").on(
      table.workspaceId,
      table.sourceId
    ),
    index("idx_ghost_candidates_workspace_status").on(
      table.workspaceId,
      table.reviewStatus
    ),
  ]
);

export const vaultRules = pgTable(
  "vault_rules",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspaces.id, { onDelete: "cascade" }),
    sourceDocId: uuid("source_doc_id")
      .notNull()
      .references(() => knowledgeItems.id, { onDelete: "cascade" }),
    ruleType: text("rule_type").notNull(),
    appliesTo: text("applies_to").array().notNull(),
    title: text("title").notNull(),
    originalTitle: text("original_title").notNull(),
    triggerCondition: text("trigger_condition").notNull(),
    expectedAction: text("expected_action").notNull(),
    defaultOwner: text("default_owner"),
    defaultOwnerId: uuid("default_owner_id"),
    sourceSnippet: text("source_snippet").notNull(),
    originalSnippet: text("original_snippet").notNull(),
    evidenceVerified: boolean("evidence_verified").notNull().default(true),
    reviewStatus: text("review_status").notNull().default("pending_review"),
    isActive: boolean("is_active").notNull().default(false),
    isStale: boolean("is_stale").notNull().default(false),
    userEdited: boolean("user_edited").notNull().default(false),
    sourceContentHash: text("source_content_hash").notNull(),
    fingerprint: text("fingerprint").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("idx_vault_rules_ws_active").on(table.workspaceId, table.isActive),
  ]
);

export const workspacesRelations = relations(workspaces, ({ many }) => ({
  knowledgeItems: many(knowledgeItems),
  tasks: many(tasks),
  ghostTaskCandidates: many(ghostTaskCandidates),
  vaultRules: many(vaultRules),
}));

export const knowledgeItemsRelations = relations(knowledgeItems, ({ one }) => ({
  workspace: one(workspaces, {
    fields: [knowledgeItems.workspaceId],
    references: [workspaces.id],
  }),
}));

export const tasksRelations = relations(tasks, ({ one }) => ({
  workspace: one(workspaces, {
    fields: [tasks.workspaceId],
    references: [workspaces.id],
  }),
}));

export const ghostTaskCandidatesRelations = relations(
  ghostTaskCandidates,
  ({ one }) => ({
    workspace: one(workspaces, {
      fields: [ghostTaskCandidates.workspaceId],
      references: [workspaces.id],
    }),
    source: one(knowledgeItems, {
      fields: [ghostTaskCandidates.sourceId],
      references: [knowledgeItems.id],
    }),
    acceptedTask: one(tasks, {
      fields: [ghostTaskCandidates.acceptedTaskId],
      references: [tasks.id],
    }),
  })
);

export const vaultRulesRelations = relations(vaultRules, ({ one }) => ({
  workspace: one(workspaces, {
    fields: [vaultRules.workspaceId],
    references: [workspaces.id],
  }),
  sourceDoc: one(knowledgeItems, {
    fields: [vaultRules.sourceDocId],
    references: [knowledgeItems.id],
  }),
}));

export type Workspace = typeof workspaces.$inferSelect;
export type NewWorkspace = typeof workspaces.$inferInsert;
export type KnowledgeItem = typeof knowledgeItems.$inferSelect;
export type NewKnowledgeItem = typeof knowledgeItems.$inferInsert;
export type Task = typeof tasks.$inferSelect;
export type NewTask = typeof tasks.$inferInsert;
export type GhostTaskCandidate = typeof ghostTaskCandidates.$inferSelect;
export type NewGhostTaskCandidate = typeof ghostTaskCandidates.$inferInsert;
export type VaultRule = typeof vaultRules.$inferSelect;
export type NewVaultRule = typeof vaultRules.$inferInsert;
