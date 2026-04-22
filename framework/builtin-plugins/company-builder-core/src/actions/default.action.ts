import { defineAction } from "@platform/schema";
import { z } from "zod";

import {
  installCompanyTemplate,
  publishOperatingModel,
  publishRole,
  rollbackOperatingModelRevision,
  stageOperatingModelRevision,
  submitWorkIntake,
  upsertDepartment
} from "../services/main.service";

export const publishOperatingModelAction = defineAction({
  id: "company.operating-models.publish",
  input: z.object({
    tenantId: z.string().min(2),
    actorId: z.string().min(2),
    modelId: z.string().min(2)
  }),
  output: z.object({
    ok: z.literal(true),
    modelId: z.string(),
    status: z.enum(["draft", "published"]),
    version: z.number().int().positive()
  }),
  permission: "company.operating-models.publish",
  idempotent: true,
  audit: true,
  handler: ({ input }) => publishOperatingModel(input)
});

export const stageOperatingModelAction = defineAction({
  id: "company.operating-models.stage",
  input: z.object({
    tenantId: z.string().min(2),
    actorId: z.string().min(2),
    modelId: z.string().min(2),
    owner: z.string().min(2),
    policyProfile: z.string().min(2),
    previewUrl: z.string().min(4).optional()
  }),
  output: z.object({
    ok: z.literal(true),
    revisionId: z.string(),
    stage: z.enum(["draft", "staged", "published", "rolled-back"]),
    canPublish: z.boolean()
  }),
  permission: "company.operating-models.stage",
  idempotent: true,
  audit: true,
  handler: ({ input }) => stageOperatingModelRevision(input)
});

export const upsertDepartmentAction = defineAction({
  id: "company.departments.upsert",
  input: z.object({
    tenantId: z.string().min(2),
    actorId: z.string().min(2),
    departmentId: z.string().min(2),
    label: z.string().min(2),
    leadRoleId: z.string().min(2),
    operatingModelId: z.string().min(2),
    slaMinutes: z.number().int().positive(),
    allowedToolIds: z.array(z.string().min(2)).optional()
  }),
  output: z.object({
    ok: z.literal(true),
    departmentId: z.string(),
    queueId: z.string(),
    status: z.enum(["draft", "active", "paused"])
  }),
  permission: "company.departments.upsert",
  idempotent: true,
  audit: true,
  handler: ({ input }) => upsertDepartment(input)
});

export const publishRoleAction = defineAction({
  id: "company.roles.publish",
  input: z.object({
    tenantId: z.string().min(2),
    actorId: z.string().min(2),
    roleId: z.string().min(2),
    label: z.string().min(2),
    capabilities: z.array(z.string().min(2)).min(1),
    escalationQueue: z.string().min(2)
  }),
  output: z.object({
    ok: z.literal(true),
    roleId: z.string(),
    status: z.enum(["draft", "published"])
  }),
  permission: "company.roles.publish",
  idempotent: true,
  audit: true,
  handler: ({ input }) => publishRole(input)
});

export const submitWorkIntakeAction = defineAction({
  id: "company.work-intakes.submit",
  input: z.object({
    tenantId: z.string().min(2),
    actorId: z.string().min(2),
    departmentId: z.string().min(2),
    title: z.string().min(3),
    description: z.string().min(12),
    idempotencyKey: z.string().min(3),
    collectionIds: z.array(z.string().min(2)).optional()
  }),
  output: z.object({
    ok: z.literal(true),
    intakeId: z.string(),
    status: z.enum(["queued", "in-progress", "waiting-approval", "completed", "recovery", "rejected", "escalated"]),
    duplicate: z.boolean(),
    aiRunId: z.string().nullable(),
    diagnosticId: z.string().nullable(),
    evalGateStatus: z.enum(["pending", "passing", "blocked", "promoted", "superseded"])
  }),
  permission: "company.work-intakes.submit",
  idempotent: true,
  audit: true,
  handler: ({ input }) => submitWorkIntake(input)
});

export const rollbackOperatingModelAction = defineAction({
  id: "company.operating-models.rollback",
  input: z.object({
    tenantId: z.string().min(2),
    actorId: z.string().min(2),
    modelId: z.string().min(2),
    targetRevision: z.number().int().positive()
  }),
  output: z.object({
    ok: z.literal(true),
    revisionId: z.string(),
    version: z.number().int().positive()
  }),
  permission: "company.operating-models.rollback",
  idempotent: true,
  audit: true,
  handler: ({ input }) => rollbackOperatingModelRevision(input)
});

export const installCompanyTemplateAction = defineAction({
  id: "company.templates.install",
  input: z.object({
    tenantId: z.string().min(2),
    actorId: z.string().min(2),
    templateId: z.string().min(2),
    label: z.string().min(2),
    sourceCatalog: z.string().min(2),
    operatingModelId: z.string().min(2),
    signatureStatus: z.enum(["verified", "pending", "rejected"]).optional()
  }),
  output: z.object({
    ok: z.literal(true),
    templateId: z.string(),
    status: z.enum(["available", "installed"]),
    skillCount: z.number().int().nonnegative(),
    agentProfileCount: z.number().int().nonnegative()
  }),
  permission: "company.templates.install",
  idempotent: true,
  audit: true,
  handler: ({ input }) => installCompanyTemplate(input)
});

export const companyBuilderActions = [
  stageOperatingModelAction,
  publishOperatingModelAction,
  upsertDepartmentAction,
  publishRoleAction,
  submitWorkIntakeAction,
  rollbackOperatingModelAction,
  installCompanyTemplateAction
] as const;
