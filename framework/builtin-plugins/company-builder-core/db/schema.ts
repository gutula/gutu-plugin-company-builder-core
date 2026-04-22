import { integer, pgTable, text, timestamp } from "drizzle-orm/pg-core";

export const operatingModels = pgTable("company_operating_models", {
  id: text("id").primaryKey(),
  tenantId: text("tenant_id").notNull(),
  label: text("label").notNull(),
  version: integer("version").notNull(),
  status: text("status").notNull(),
  departmentCount: integer("department_count").notNull(),
  roleCount: integer("role_count").notNull(),
  releaseGateStatus: text("release_gate_status").notNull(),
  publishedAt: timestamp("published_at"),
  updatedAt: timestamp("updated_at").notNull().defaultNow()
});

export const departments = pgTable("company_departments", {
  id: text("id").primaryKey(),
  tenantId: text("tenant_id").notNull(),
  label: text("label").notNull(),
  status: text("status").notNull(),
  queueId: text("queue_id").notNull(),
  leadRoleId: text("lead_role_id").notNull(),
  operatingModelId: text("operating_model_id").notNull(),
  slaMinutes: integer("sla_minutes").notNull(),
  activeIntakes: integer("active_intakes").notNull(),
  updatedAt: timestamp("updated_at").notNull().defaultNow()
});

export const companyRoles = pgTable("company_roles", {
  id: text("id").primaryKey(),
  tenantId: text("tenant_id").notNull(),
  label: text("label").notNull(),
  status: text("status").notNull(),
  capabilityCount: integer("capability_count").notNull(),
  escalationQueue: text("escalation_queue").notNull(),
  updatedAt: timestamp("updated_at").notNull().defaultNow()
});

export const workQueues = pgTable("company_work_queues", {
  id: text("id").primaryKey(),
  tenantId: text("tenant_id").notNull(),
  departmentId: text("department_id").notNull(),
  label: text("label").notNull(),
  activeRuns: integer("active_runs").notNull(),
  pendingApprovals: integer("pending_approvals").notNull(),
  escalatedRuns: integer("escalated_runs").notNull(),
  openIssues: integer("open_issues").notNull(),
  blockedIssues: integer("blocked_issues").notNull(),
  inboxItems: integer("inbox_items").notNull(),
  deadLetters: integer("dead_letters").notNull(),
  resumableSessions: integer("resumable_sessions").notNull(),
  runtimePolicyWarnings: integer("runtime_policy_warnings").notNull(),
  knowledgeFreshness: text("knowledge_freshness").notNull(),
  evalGateStatus: text("eval_gate_status").notNull(),
  issueBoardPath: text("issue_board_path").notNull(),
  sessionConsolePath: text("session_console_path").notNull(),
  updatedAt: timestamp("updated_at").notNull().defaultNow()
});

export const operatingModelRevisions = pgTable("company_operating_model_revisions", {
  id: text("id").primaryKey(),
  tenantId: text("tenant_id").notNull(),
  operatingModelId: text("operating_model_id").notNull(),
  revision: integer("revision").notNull(),
  stage: text("stage").notNull(),
  rollbackTarget: integer("rollback_target"),
  owner: text("owner").notNull(),
  policyProfile: text("policy_profile").notNull(),
  previewUrl: text("preview_url"),
  diffCount: integer("diff_count").notNull(),
  testEvidenceCount: integer("test_evidence_count").notNull(),
  publishApprovalState: text("publish_approval_state").notNull(),
  updatedAt: timestamp("updated_at").notNull().defaultNow()
});

export const companyTemplates = pgTable("company_templates", {
  id: text("id").primaryKey(),
  tenantId: text("tenant_id").notNull(),
  label: text("label").notNull(),
  sourceCatalog: text("source_catalog").notNull(),
  status: text("status").notNull(),
  operatingModelId: text("operating_model_id").notNull(),
  skillCount: integer("skill_count").notNull(),
  agentProfileCount: integer("agent_profile_count").notNull(),
  signatureStatus: text("signature_status").notNull(),
  updatedAt: timestamp("updated_at").notNull().defaultNow()
});

export const companyAssignmentSummaries = pgTable("company_assignment_summaries", {
  id: text("id").primaryKey(),
  tenantId: text("tenant_id").notNull(),
  targetType: text("target_type").notNull(),
  targetId: text("target_id").notNull(),
  requiredSkillCount: integer("required_skill_count").notNull(),
  optionalSkillCount: integer("optional_skill_count").notNull(),
  deniedSkillCount: integer("denied_skill_count").notNull(),
  agentProfileCount: integer("agent_profile_count").notNull(),
  updatedAt: timestamp("updated_at").notNull().defaultNow()
});
