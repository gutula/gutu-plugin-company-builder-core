import { defineResource } from "@platform/schema";
import { z } from "zod";

import {
  companyAssignmentSummaries,
  companyRoles,
  companyTemplates,
  departments,
  operatingModelRevisions,
  operatingModels,
  workQueues
} from "../../db/schema";

export const OperatingModelResource = defineResource({
  id: "company.operating-models",
  table: operatingModels,
  contract: z.object({
    id: z.string().min(2),
    tenantId: z.string().min(2),
    label: z.string().min(2),
    version: z.number().int().positive(),
    status: z.enum(["draft", "published"]),
    departmentCount: z.number().int().nonnegative(),
    roleCount: z.number().int().nonnegative(),
    releaseGateStatus: z.enum(["pending", "passing", "blocked", "promoted", "superseded"]),
    publishedAt: z.string().nullable(),
    updatedAt: z.string()
  }),
  fields: {
    label: { searchable: true, sortable: true, label: "Model" },
    status: { filter: "select", label: "Status" },
    version: { sortable: true, filter: "number", label: "Version" },
    releaseGateStatus: { filter: "select", label: "Eval gate" },
    updatedAt: { sortable: true, label: "Updated" }
  },
  admin: {
    autoCrud: true,
    defaultColumns: ["label", "status", "version", "releaseGateStatus", "updatedAt"]
  },
  portal: { enabled: false },
  ai: {
    curatedReadModel: true,
    purpose: "Published company operating models composed on top of the hardened AI core.",
    citationLabelField: "label",
    allowedFields: ["label", "status", "version", "departmentCount", "roleCount", "releaseGateStatus", "updatedAt"]
  }
});

export const DepartmentResource = defineResource({
  id: "company.departments",
  table: departments,
  contract: z.object({
    id: z.string().min(2),
    tenantId: z.string().min(2),
    label: z.string().min(2),
    status: z.enum(["draft", "active", "paused"]),
    queueId: z.string().min(2),
    leadRoleId: z.string().min(2),
    operatingModelId: z.string().min(2),
    slaMinutes: z.number().int().positive(),
    activeIntakes: z.number().int().nonnegative(),
    updatedAt: z.string()
  }),
  fields: {
    label: { searchable: true, sortable: true, label: "Department" },
    status: { filter: "select", label: "Status" },
    queueId: { searchable: true, sortable: true, label: "Queue" },
    slaMinutes: { sortable: true, filter: "number", label: "SLA" },
    activeIntakes: { sortable: true, filter: "number", label: "Active intakes" },
    updatedAt: { sortable: true, label: "Updated" }
  },
  admin: {
    autoCrud: true,
    defaultColumns: ["label", "status", "queueId", "slaMinutes", "activeIntakes", "updatedAt"]
  },
  portal: { enabled: false },
  ai: {
    curatedReadModel: true,
    purpose: "Department contracts that own queues, SLAs, and operating-model routing.",
    citationLabelField: "label",
    allowedFields: ["label", "status", "queueId", "leadRoleId", "operatingModelId", "slaMinutes", "activeIntakes", "updatedAt"]
  }
});

export const CompanyRoleResource = defineResource({
  id: "company.roles",
  table: companyRoles,
  contract: z.object({
    id: z.string().min(2),
    tenantId: z.string().min(2),
    label: z.string().min(2),
    status: z.enum(["draft", "published"]),
    capabilityCount: z.number().int().nonnegative(),
    escalationQueue: z.string().min(2),
    updatedAt: z.string()
  }),
  fields: {
    label: { searchable: true, sortable: true, label: "Role" },
    status: { filter: "select", label: "Status" },
    capabilityCount: { sortable: true, filter: "number", label: "Capabilities" },
    escalationQueue: { searchable: true, sortable: true, label: "Escalation queue" },
    updatedAt: { sortable: true, label: "Updated" }
  },
  admin: {
    autoCrud: true,
    defaultColumns: ["label", "status", "capabilityCount", "escalationQueue", "updatedAt"]
  },
  portal: { enabled: false },
  ai: {
    curatedReadModel: true,
    purpose: "Department and leadership roles published into the company operating model.",
    citationLabelField: "label",
    allowedFields: ["label", "status", "capabilityCount", "escalationQueue", "updatedAt"]
  }
});

export const WorkQueueResource = defineResource({
  id: "company.work-queues",
  table: workQueues,
  contract: z.object({
    id: z.string().min(2),
    tenantId: z.string().min(2),
    departmentId: z.string().min(2),
    label: z.string().min(2),
    activeRuns: z.number().int().nonnegative(),
    pendingApprovals: z.number().int().nonnegative(),
    escalatedRuns: z.number().int().nonnegative(),
    openIssues: z.number().int().nonnegative(),
    blockedIssues: z.number().int().nonnegative(),
    inboxItems: z.number().int().nonnegative(),
    deadLetters: z.number().int().nonnegative(),
    resumableSessions: z.number().int().nonnegative(),
    runtimePolicyWarnings: z.number().int().nonnegative(),
    knowledgeFreshness: z.enum(["healthy", "warning", "stale"]),
    evalGateStatus: z.enum(["pending", "passing", "blocked", "promoted", "superseded"]),
    issueBoardPath: z.string().min(2),
    sessionConsolePath: z.string().min(2),
    updatedAt: z.string()
  }),
  fields: {
    label: { searchable: true, sortable: true, label: "Queue" },
    activeRuns: { sortable: true, filter: "number", label: "Active runs" },
    pendingApprovals: { sortable: true, filter: "number", label: "Pending approvals" },
    escalatedRuns: { sortable: true, filter: "number", label: "Escalated runs" },
    openIssues: { sortable: true, filter: "number", label: "Open issues" },
    blockedIssues: { sortable: true, filter: "number", label: "Blocked issues" },
    inboxItems: { sortable: true, filter: "number", label: "Inbox items" },
    deadLetters: { sortable: true, filter: "number", label: "Dead letters" },
    resumableSessions: { sortable: true, filter: "number", label: "Resumable sessions" },
    runtimePolicyWarnings: { sortable: true, filter: "number", label: "Runtime policy alerts" },
    knowledgeFreshness: { filter: "select", label: "Knowledge freshness" },
    evalGateStatus: { filter: "select", label: "Eval gate" },
    updatedAt: { sortable: true, label: "Updated" }
  },
  admin: {
    autoCrud: true,
    defaultColumns: [
      "label",
      "activeRuns",
      "pendingApprovals",
      "openIssues",
      "blockedIssues",
      "deadLetters",
      "resumableSessions",
      "knowledgeFreshness",
      "evalGateStatus",
      "updatedAt"
    ]
  },
  portal: { enabled: false },
  ai: {
    curatedReadModel: true,
    purpose: "Operator-facing queue state composed from AI runs, approvals, knowledge freshness, and release gates.",
    citationLabelField: "label",
    allowedFields: [
      "label",
      "departmentId",
      "activeRuns",
      "pendingApprovals",
      "escalatedRuns",
      "openIssues",
      "blockedIssues",
      "inboxItems",
      "deadLetters",
      "resumableSessions",
      "runtimePolicyWarnings",
      "knowledgeFreshness",
      "evalGateStatus",
      "issueBoardPath",
      "sessionConsolePath",
      "updatedAt"
    ]
  }
});

export const OperatingModelRevisionResource = defineResource({
  id: "company.operating-model-revisions",
  table: operatingModelRevisions,
  contract: z.object({
    id: z.string().min(2),
    tenantId: z.string().min(2),
    operatingModelId: z.string().min(2),
    revision: z.number().int().positive(),
    stage: z.enum(["draft", "staged", "published", "rolled-back"]),
    rollbackTarget: z.number().int().positive().nullable(),
    owner: z.string().min(2),
    policyProfile: z.string().min(2),
    previewUrl: z.string().nullable(),
    diffCount: z.number().int().nonnegative(),
    testEvidenceCount: z.number().int().nonnegative(),
    publishApprovalState: z.enum(["pending", "approved", "rejected"]),
    updatedAt: z.string()
  }),
  fields: {
    operatingModelId: { searchable: true, sortable: true, label: "Operating model" },
    revision: { sortable: true, filter: "number", label: "Revision" },
    stage: { filter: "select", label: "Stage" },
    owner: { searchable: true, sortable: true, label: "Owner" },
    policyProfile: { searchable: true, sortable: true, label: "Policy" },
    updatedAt: { sortable: true, label: "Updated" }
  },
  admin: {
    autoCrud: true,
    defaultColumns: ["operatingModelId", "revision", "stage", "owner", "policyProfile", "updatedAt"]
  },
  portal: { enabled: false },
  ai: {
    curatedReadModel: true,
    purpose: "Staged and published operating-model revisions for the company builder control plane.",
    citationLabelField: "operatingModelId",
    allowedFields: [
      "operatingModelId",
      "revision",
      "stage",
      "rollbackTarget",
      "owner",
      "policyProfile",
      "previewUrl",
      "diffCount",
      "testEvidenceCount",
      "publishApprovalState",
      "updatedAt"
    ]
  }
});

export const CompanyTemplateResource = defineResource({
  id: "company.templates",
  table: companyTemplates,
  contract: z.object({
    id: z.string().min(2),
    tenantId: z.string().min(2),
    label: z.string().min(2),
    sourceCatalog: z.string().min(2),
    status: z.enum(["available", "installed"]),
    operatingModelId: z.string().min(2),
    skillCount: z.number().int().nonnegative(),
    agentProfileCount: z.number().int().nonnegative(),
    signatureStatus: z.enum(["verified", "pending", "rejected"]),
    updatedAt: z.string()
  }),
  fields: {
    label: { searchable: true, sortable: true, label: "Template" },
    sourceCatalog: { searchable: true, sortable: true, label: "Catalog" },
    status: { filter: "select", label: "Status" },
    signatureStatus: { filter: "select", label: "Signature" },
    updatedAt: { sortable: true, label: "Updated" }
  },
  admin: {
    autoCrud: true,
    defaultColumns: ["label", "sourceCatalog", "status", "signatureStatus", "updatedAt"]
  },
  portal: { enabled: false },
  ai: {
    curatedReadModel: true,
    purpose: "Signed company templates imported from the plugin catalog and installed into Pack 0 operating models.",
    citationLabelField: "label",
    allowedFields: [
      "label",
      "sourceCatalog",
      "status",
      "operatingModelId",
      "skillCount",
      "agentProfileCount",
      "signatureStatus",
      "updatedAt"
    ]
  }
});

export const CompanyAssignmentSummaryResource = defineResource({
  id: "company.assignment-summaries",
  table: companyAssignmentSummaries,
  contract: z.object({
    id: z.string().min(2),
    tenantId: z.string().min(2),
    targetType: z.enum(["department", "role", "agent-profile"]),
    targetId: z.string().min(2),
    requiredSkillCount: z.number().int().nonnegative(),
    optionalSkillCount: z.number().int().nonnegative(),
    deniedSkillCount: z.number().int().nonnegative(),
    agentProfileCount: z.number().int().nonnegative(),
    updatedAt: z.string()
  }),
  fields: {
    targetType: { filter: "select", label: "Target Type" },
    targetId: { searchable: true, sortable: true, label: "Target" },
    requiredSkillCount: { sortable: true, filter: "number", label: "Required" },
    optionalSkillCount: { sortable: true, filter: "number", label: "Optional" },
    deniedSkillCount: { sortable: true, filter: "number", label: "Denied" },
    agentProfileCount: { sortable: true, filter: "number", label: "Profiles" },
    updatedAt: { sortable: true, label: "Updated" }
  },
  admin: {
    autoCrud: true,
    defaultColumns: ["targetType", "targetId", "requiredSkillCount", "agentProfileCount", "updatedAt"]
  },
  portal: { enabled: false },
  ai: {
    curatedReadModel: true,
    purpose: "Cross-plugin summaries that show how skills and agent profiles are assigned into company targets.",
    citationLabelField: "targetId",
    allowedFields: [
      "targetType",
      "targetId",
      "requiredSkillCount",
      "optionalSkillCount",
      "deniedSkillCount",
      "agentProfileCount",
      "updatedAt"
    ]
  }
});

export const companyBuilderResources = [
  OperatingModelResource,
  DepartmentResource,
  CompanyRoleResource,
  WorkQueueResource,
  OperatingModelRevisionResource,
  CompanyTemplateResource,
  CompanyAssignmentSummaryResource
] as const;
