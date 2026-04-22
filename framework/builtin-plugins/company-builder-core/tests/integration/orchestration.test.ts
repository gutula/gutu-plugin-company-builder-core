import { afterEach, beforeEach, describe, expect, it } from "bun:test";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { resolveStateFile } from "@platform/ai-runtime";
import { approveAgentCheckpointDecision, escalateAgentRunControl, listAgentRuns, listPendingApprovals } from "@plugins/ai-core";
import { listReleaseGates } from "@plugins/ai-evals";
import { listRetrievalDiagnostics } from "@plugins/ai-rag";

import { listWorkIntakes, listWorkQueues, submitWorkIntake } from "../../src/services/main.service";

describe("company-builder integration", () => {
  let stateDir = "";
  const previousStateDir = process.env.GUTU_STATE_DIR;

  beforeEach(() => {
    stateDir = mkdtempSync(join(tmpdir(), "gutu-company-builder-integration-"));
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

  function patchRagCollection(
    collectionId: string,
    updater: (document: Record<string, unknown>) => Record<string, unknown>
  ): void {
    const ragStatePath = resolveStateFile("ai-memory-rag.json");
    listRetrievalDiagnostics();
    const ragState = JSON.parse(readFileSync(ragStatePath, "utf8")) as {
      documents: Array<Record<string, unknown>>;
    };
    ragState.documents = ragState.documents.map((document) => (document.collectionId === collectionId ? updater(document) : document));
    writeFileSync(ragStatePath, `${JSON.stringify(ragState, null, 2)}\n`, "utf8");
  }

  it("runs finance intake through approval, verification, and completed company workflow state", () => {
    patchRagCollection("memory-collection:kb", (document) => ({
      ...document,
      reviewState: "approved",
      trustScore: 96,
      updatedAt: "2026-04-22T11:00:00.000Z",
      expiresAt: "2026-04-23T11:00:00.000Z"
    }));

    const approvalsBefore = listPendingApprovals().length;
    const financeQueueBefore = listWorkQueues().find((queue) => queue.departmentId === "department:finance");
    const diagnosticsBefore = listRetrievalDiagnostics().length;

    const intake = submitWorkIntake({
      tenantId: "tenant-platform",
      actorId: "actor-admin",
      departmentId: "department:finance",
      title: "Finance exception approval packet",
      description: "Review the finance exception approval packet and wait for approval before mutation.",
      idempotencyKey: "integration-finance-approval-1",
      collectionIds: ["memory-collection:kb"]
    });

    expect(intake.status).toBe("waiting-approval");
    expect(intake.aiRunId).not.toBeNull();
    expect(intake.issueId).not.toBeNull();
    expect(intake.runtimeSessionId).not.toBeNull();
    expect(intake.diagnosticId).not.toBeNull();
    expect(listPendingApprovals()).toHaveLength(approvalsBefore + 1);
    expect(listRetrievalDiagnostics()).toHaveLength(diagnosticsBefore + 1);
    expect(listWorkQueues().find((queue) => queue.departmentId === "department:finance")?.pendingApprovals).toBe(
      (financeQueueBefore?.pendingApprovals ?? 0) + 1
    );
    expect(listWorkQueues().find((queue) => queue.departmentId === "department:finance")?.openIssues).toBeGreaterThanOrEqual(1);
    expect(listWorkQueues().find((queue) => queue.departmentId === "department:finance")?.inboxItems).toBeGreaterThanOrEqual(1);
    expect(listWorkQueues().find((queue) => queue.departmentId === "department:finance")?.resumableSessions).toBe(0);

    const run = listAgentRuns().find((entry) => entry.id === intake.aiRunId);
    const checkpoint = run?.checkpoints.find((entry) => entry.state === "pending");

    const approval = approveAgentCheckpointDecision({
      tenantId: "tenant-platform",
      actorId: "actor-admin",
      runId: intake.aiRunId ?? "",
      checkpointId: checkpoint?.id ?? "",
      approved: true,
      note: "Approved after finance review.",
      expectedReplayFingerprint: run?.replayFingerprint
    });

    expect(approval.status).toBe("completed");
    expect(listPendingApprovals()).toHaveLength(approvalsBefore);

    const refreshed = listWorkIntakes().find((entry) => entry.id === intake.intakeId);
    expect(refreshed?.status).toBe("completed");
    expect(refreshed?.workflowState).toBe("completed");
    expect(listWorkQueues().find((queue) => queue.departmentId === "department:finance")?.pendingApprovals).toBe(
      financeQueueBefore?.pendingApprovals ?? 0
    );
  });

  it("routes stale or missing knowledge into recovery before AI execution begins", () => {
    patchRagCollection("memory-collection:ops", (document) => ({
      ...document,
      reviewState: "approved",
      updatedAt: "2026-04-19T00:00:00.000Z",
      expiresAt: "2026-04-20T00:00:00.000Z"
    }));

    const intake = submitWorkIntake({
      tenantId: "tenant-platform",
      actorId: "actor-admin",
      departmentId: "department:ops",
      title: "Recover from stale company knowledge",
      description: "The routing knowledge is missing, so this intake should move to recovery.",
      idempotencyKey: "integration-knowledge-recovery-1",
      collectionIds: ["memory-collection:ops"]
    });

    expect(intake.status).toBe("recovery");
    expect(intake.aiRunId).toBeNull();
    expect(intake.issueId).not.toBeNull();
    expect(intake.runtimeSessionId).toBeNull();
    expect(intake.diagnosticId).not.toBeNull();
    expect(listWorkIntakes().find((entry) => entry.id === intake.intakeId)?.workflowState).toBe("recovery");
    expect(listRetrievalDiagnostics().some((entry) => entry.id === intake.diagnosticId)).toBe(true);
    expect(listWorkQueues().find((queue) => queue.departmentId === "department:ops")?.openIssues).toBeGreaterThanOrEqual(1);
    expect(listWorkQueues().find((queue) => queue.departmentId === "department:ops")?.issueBoardPath).toBe("/admin/issues");
  });

  it("halts company work when the company-pack eval gate is blocked", () => {
    const statePath = resolveStateFile("ai-evals.json");
    listReleaseGates();
    const evalState = JSON.parse(readFileSync(statePath, "utf8")) as {
      releaseGates: Array<Record<string, unknown>>;
    };
    evalState.releaseGates = evalState.releaseGates.map((gate) =>
      gate.subjectId === "company-builder-core@0.1.0" ? { ...gate, status: "blocked" } : gate
    );
    writeFileSync(statePath, `${JSON.stringify(evalState, null, 2)}\n`, "utf8");

    const intake = submitWorkIntake({
      tenantId: "tenant-platform",
      actorId: "actor-admin",
      departmentId: "department:ops",
      title: "Blocked by eval gate",
      description: "Do not allow this intake to start while the company-pack gate is blocked.",
      idempotencyKey: "integration-eval-gate-block-1"
    });

    expect(intake.status).toBe("recovery");
    expect(intake.evalGateStatus).toBe("blocked");
    expect(intake.aiRunId).toBeNull();
    expect(intake.issueId).not.toBeNull();
    expect(intake.runtimeSessionId).toBeNull();
  });

  it("completes bounded operations intake when knowledge and eval gates are healthy", () => {
    patchRagCollection("memory-collection:ops", (document) => ({
      ...document,
      reviewState: "approved",
      trustScore: 95,
      updatedAt: "2026-04-22T11:15:00.000Z",
      expiresAt: "2026-04-23T11:15:00.000Z"
    }));

    const queueBefore = listWorkQueues().find((queue) => queue.departmentId === "department:ops");
    const intake = submitWorkIntake({
      tenantId: "tenant-platform",
      actorId: "actor-admin",
      departmentId: "department:ops",
      title: "Healthy ops queue review",
      description: "Summarize the healthy ops queue without requiring approval.",
      idempotencyKey: "integration-ops-complete-1",
      collectionIds: ["memory-collection:ops"]
    });

    expect(intake.status).toBe("completed");
    expect(intake.aiRunId).not.toBeNull();
    expect(intake.issueId).not.toBeNull();
    expect(intake.runtimeSessionId).toBeNull();
    expect(intake.diagnosticId).not.toBeNull();
    expect(listWorkIntakes().find((entry) => entry.id === intake.intakeId)?.workflowState).toBe("completed");
    expect(listWorkQueues().find((queue) => queue.departmentId === "department:ops")?.pendingApprovals).toBe(
      queueBefore?.pendingApprovals ?? 0
    );
    expect(listWorkQueues().find((queue) => queue.departmentId === "department:ops")?.openIssues).toBeGreaterThanOrEqual(1);
    expect(listWorkQueues().find((queue) => queue.departmentId === "department:ops")?.resumableSessions).toBe(0);
  });

  it("deduplicates repeated finance intake submissions without duplicating approvals or diagnostics", () => {
    patchRagCollection("memory-collection:kb", (document) => ({
      ...document,
      reviewState: "approved",
      trustScore: 96,
      updatedAt: "2026-04-22T11:20:00.000Z",
      expiresAt: "2026-04-23T11:20:00.000Z"
    }));

    const diagnosticsBefore = listRetrievalDiagnostics().length;
    const approvalsBefore = listPendingApprovals().length;
    const first = submitWorkIntake({
      tenantId: "tenant-platform",
      actorId: "actor-admin",
      departmentId: "department:finance",
      title: "Repeat finance approval packet",
      description: "Submit the same finance approval packet twice and keep one governed record.",
      idempotencyKey: "integration-finance-dedupe-1",
      collectionIds: ["memory-collection:kb"]
    });
    const second = submitWorkIntake({
      tenantId: "tenant-platform",
      actorId: "actor-admin",
      departmentId: "department:finance",
      title: "Repeat finance approval packet",
      description: "Submit the same finance approval packet twice and keep one governed record.",
      idempotencyKey: "integration-finance-dedupe-1",
      collectionIds: ["memory-collection:kb"]
    });

    expect(first.status).toBe("waiting-approval");
    expect(second.duplicate).toBe(true);
    expect(second.intakeId).toBe(first.intakeId);
    expect(second.issueId).toBe(first.issueId);
    expect(second.runtimeSessionId).toBe(first.runtimeSessionId);
    expect(listRetrievalDiagnostics()).toHaveLength(diagnosticsBefore + 1);
    expect(listPendingApprovals()).toHaveLength(approvalsBefore + 1);
  });

  it("reflects escalated AI runs in company queues and intake state", () => {
    patchRagCollection("memory-collection:kb", (document) => ({
      ...document,
      reviewState: "approved",
      trustScore: 96,
      updatedAt: "2026-04-22T11:25:00.000Z",
      expiresAt: "2026-04-23T11:25:00.000Z"
    }));

    const queueBefore = listWorkQueues().find((queue) => queue.departmentId === "department:finance");
    const intake = submitWorkIntake({
      tenantId: "tenant-platform",
      actorId: "actor-admin",
      departmentId: "department:finance",
      title: "Escalated finance queue review",
      description: "Submit a finance intake, then escalate its pending AI run.",
      idempotencyKey: "integration-finance-escalate-1",
      collectionIds: ["memory-collection:kb"]
    });
    const run = listAgentRuns().find((entry) => entry.id === intake.aiRunId);
    const escalation = escalateAgentRunControl({
      tenantId: "tenant-platform",
      actorId: "actor-admin",
      runId: intake.aiRunId ?? "",
      reason: "Escalate for department lead attention.",
      expectedReplayFingerprint: run?.replayFingerprint
    });

    expect(escalation.status).toBe("escalated");
    expect(listWorkIntakes().find((entry) => entry.id === intake.intakeId)?.status).toBe("escalated");
    expect(listWorkIntakes().find((entry) => entry.id === intake.intakeId)?.workflowState).toBe("escalated");
    expect(listWorkQueues().find((queue) => queue.departmentId === "department:finance")?.escalatedRuns).toBe(
      (queueBefore?.escalatedRuns ?? 0) + 1
    );
  });
});
