import { afterEach, beforeEach, describe, expect, it } from "bun:test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import {
  installCompanyTemplate,
  listCompanyAssignmentSummaries,
  listCompanyTemplates,
  listOperatingModelRevisions,
  listWorkIntakes,
  listWorkQueues,
  publishOperatingModel,
  publishRole,
  rollbackOperatingModelRevision,
  stageOperatingModelRevision,
  submitWorkIntake,
  upsertDepartment
} from "../../src/services/main.service";

describe("company-builder services", () => {
  let stateDir = "";
  const previousStateDir = process.env.GUTU_STATE_DIR;

  beforeEach(() => {
    stateDir = mkdtempSync(join(tmpdir(), "gutu-company-builder-state-"));
    process.env.GUTU_STATE_DIR = stateDir;
  });

  afterEach(() => {
    rmSync(stateDir, { recursive: true, force: true });
    if (previousStateDir === undefined) {
      delete process.env.GUTU_STATE_DIR;
      return;
    }
    process.env.GUTU_STATE_DIR = previousStateDir;
  });

  it("upserts departments, publishes roles and operating models", () => {
    const role = publishRole({
      tenantId: "tenant-platform",
      actorId: "actor-admin",
      roleId: "role:support-lead",
      label: "Support Lead",
      capabilities: ["queue.manage", "work.approve"],
      escalationQueue: "company-support-escalations"
    });
    const department = upsertDepartment({
      tenantId: "tenant-platform",
      actorId: "actor-admin",
      departmentId: "department:support",
      label: "Support",
      leadRoleId: "role:support-lead",
      operatingModelId: "operating-model:pack0",
      slaMinutes: 120,
      allowedToolIds: ["crm.contacts.list"]
    });
    const model = publishOperatingModel({
      tenantId: "tenant-platform",
      actorId: "actor-admin",
      modelId: "operating-model:pack0"
    });

    expect(role.status).toBe("published");
    expect(department.queueId).toContain("support");
    expect(model.status).toBe("published");
  });

  it("stages revisions, installs templates, and can roll back published operating models", () => {
    const staged = stageOperatingModelRevision({
      tenantId: "tenant-platform",
      actorId: "actor-admin",
      modelId: "operating-model:pack0",
      owner: "actor-admin",
      policyProfile: "policy.company.default",
      previewUrl: "/apps/company-builder"
    });
    const template = installCompanyTemplate({
      tenantId: "tenant-platform",
      actorId: "actor-admin",
      templateId: "company-template:test-pack0",
      label: "Test Pack 0",
      sourceCatalog: "catalogs/gutu-plugins/channels/next.json",
      operatingModelId: "operating-model:pack0"
    });
    const published = publishOperatingModel({
      tenantId: "tenant-platform",
      actorId: "actor-admin",
      modelId: "operating-model:pack0"
    });
    const rolledBack = rollbackOperatingModelRevision({
      tenantId: "tenant-platform",
      actorId: "actor-admin",
      modelId: "operating-model:pack0",
      targetRevision: 1
    });

    expect(staged.stage).toBe("staged");
    expect(template.status).toBe("installed");
    expect(published.version).toBeGreaterThanOrEqual(2);
    expect(rolledBack.version).toBe(1);
    expect(listOperatingModelRevisions().some((entry) => entry.operatingModelId === "operating-model:pack0")).toBe(true);
    expect(listCompanyTemplates().some((entry) => entry.id === "company-template:test-pack0")).toBe(true);
  });

  it("deduplicates repeated work intake submissions", () => {
    const first = submitWorkIntake({
      tenantId: "tenant-platform",
      actorId: "actor-admin",
      departmentId: "department:ops",
      title: "Operator handoff review",
      description: "Summarize the operator queue and return next actions for the shift lead.",
      idempotencyKey: "ops-handoff-1"
    });
    const second = submitWorkIntake({
      tenantId: "tenant-platform",
      actorId: "actor-admin",
      departmentId: "department:ops",
      title: "Operator handoff review",
      description: "Summarize the operator queue and return next actions for the shift lead.",
      idempotencyKey: "ops-handoff-1"
    });

    expect(first.duplicate).toBe(false);
    expect(first.issueId).not.toBeNull();
    expect(first.runtimeSessionId).toBeNull();
    expect(second.duplicate).toBe(true);
    expect(second.intakeId).toBe(first.intakeId);
    expect(second.issueId).toBe(first.issueId);
    expect(second.runtimeSessionId).toBe(first.runtimeSessionId);
    expect(listWorkIntakes().filter((intake) => intake.idempotencyKey === "ops-handoff-1")).toHaveLength(1);
    expect(listWorkQueues().find((queue) => queue.departmentId === "department:ops")?.openIssues).toBeGreaterThanOrEqual(1);
    expect(listWorkQueues().find((queue) => queue.departmentId === "department:ops")?.issueBoardPath).toBe("/admin/issues");
    expect(listWorkQueues().find((queue) => queue.departmentId === "department:ops")?.resumableSessions).toBe(0);
  });

  it("rejects cross-tenant submissions and keeps queue state stable", () => {
    let errorMessage = "";
    try {
      submitWorkIntake({
        tenantId: "tenant-other",
        actorId: "actor-admin",
        departmentId: "department:ops",
        title: "Cross tenant attempt",
        description: "This should fail because the department belongs to another tenant.",
        idempotencyKey: "cross-tenant-1"
      });
    } catch (error) {
      errorMessage = error instanceof Error ? error.message : String(error);
    }

    expect(errorMessage).toContain("Unknown department");
    expect(listWorkQueues().some((queue) => queue.departmentId === "department:ops")).toBe(true);
  });

  it("exposes assignment summaries for departments, roles, and agent profiles", () => {
    const summaries = listCompanyAssignmentSummaries();

    expect(summaries.some((summary) => summary.targetType === "department" && summary.targetId === "department:finance")).toBe(true);
    expect(summaries.some((summary) => summary.targetType === "role" && summary.targetId === "role:finance-lead")).toBe(true);
    expect(summaries.some((summary) => summary.targetType === "agent-profile")).toBe(true);
  });

  it("surfaces blocked issue, inbox, and dead-letter pivots in queue reporting", () => {
    const financeQueue = listWorkQueues().find((queue) => queue.departmentId === "department:finance");

    expect(financeQueue?.blockedIssues).toBeGreaterThanOrEqual(0);
    expect(financeQueue?.inboxItems).toBeGreaterThanOrEqual(0);
    expect(financeQueue?.deadLetters).toBeGreaterThanOrEqual(0);
    expect(financeQueue?.sessionConsolePath).toBe("/admin/runtime/sessions");
  });
});
