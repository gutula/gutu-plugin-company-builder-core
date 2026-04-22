import {
  diffBuilderPayload,
  publishBuilderRevision,
  rollbackBuilderRevision,
  stageBuilderRevision,
  simulateBuilderPublish,
  type BuilderPublishContract
} from "@platform/admin-builders";
import { loadJsonState, updateJsonState } from "@platform/ai-runtime";
import { normalizeActionInput } from "@platform/schema";
import { listAgentRuns, listPendingApprovals, submitAgentRun } from "@plugins/ai-core";
import { listReleaseGates } from "@plugins/ai-evals";
import { listMemoryDocuments, retrieveTenantKnowledge } from "@plugins/ai-rag";
import {
  listAgentProfiles,
  listSkillAssignments,
  listSkills,
  type AgentProfileRecord,
  type SkillAssignmentRecord
} from "@plugins/ai-skills-core";
import { getAutomationOverview, listAutomationDeadLetters, listRoutines } from "@plugins/automation-core";
import { getExecutionOverview, listExecutionWorkspaces } from "@plugins/execution-workspaces-core";
import { getIntegrationOverview, listConnectors } from "@plugins/integration-core";
import { createIssue, listIssueDependencies, listIssueInbox, listIssues, listIssueSessions, upsertIssueProject } from "@plugins/issues-core";
import { scheduleJobExecution } from "@plugins/jobs-core";
import { queueNotificationMessage } from "@plugins/notifications-core";
import { getRuntimeBridgeOverview, listWatchedWorkspaces, prepareRuntimeSession } from "@plugins/runtime-bridge-core";
import { transitionWorkflowInstance } from "@plugins/workflow-core";

export type CompanyOperatingModel = {
  id: string;
  tenantId: string;
  label: string;
  version: number;
  status: "draft" | "published";
  departmentIds: string[];
  roleIds: string[];
  knowledgeCollectionIds: string[];
  evalDatasetId: string;
  releaseGateSubjectId: string;
  workflowDefinitionKey: "company-work-intake";
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type CompanyDepartment = {
  id: string;
  tenantId: string;
  label: string;
  status: "draft" | "active" | "paused";
  queueId: string;
  leadRoleId: string;
  operatingModelId: string;
  slaMinutes: number;
  allowedToolIds: string[];
  createdAt: string;
  updatedAt: string;
};

export type CompanyRole = {
  id: string;
  tenantId: string;
  label: string;
  status: "draft" | "published";
  capabilities: string[];
  escalationQueue: string;
  createdAt: string;
  updatedAt: string;
};

export type CompanyWorkQueue = {
  id: string;
  tenantId: string;
  departmentId: string;
  label: string;
  activeRuns: number;
  pendingApprovals: number;
  escalatedRuns: number;
  openIssues: number;
  blockedIssues: number;
  inboxItems: number;
  deadLetters: number;
  resumableSessions: number;
  runtimePolicyWarnings: number;
  knowledgeFreshness: "healthy" | "warning" | "stale";
  evalGateStatus: "pending" | "passing" | "blocked" | "promoted" | "superseded";
  issueBoardPath: string;
  sessionConsolePath: string;
  updatedAt: string;
};

export type CompanyWorkIntake = {
  id: string;
  tenantId: string;
  operatingModelId: string;
  departmentId: string;
  requesterId: string;
  title: string;
  description: string;
  idempotencyKey: string;
  status: "queued" | "in-progress" | "waiting-approval" | "completed" | "recovery" | "rejected" | "escalated";
  aiRunId: string | null;
  issueId: string | null;
  runtimeSessionId: string | null;
  workflowState: string;
  diagnosticId: string | null;
  evalGateId: string | null;
  duplicateOf: string | null;
  createdAt: string;
  updatedAt: string;
};

export type CompanyOperatingModelRevision = {
  id: string;
  tenantId: string;
  operatingModelId: string;
  revision: number;
  stage: "draft" | "staged" | "published" | "rolled-back";
  rollbackTarget: number | null;
  owner: string;
  policyProfile: string;
  previewUrl: string | null;
  diff: string[];
  testEvidence: string[];
  publishApprovalState: "pending" | "approved" | "rejected";
  createdAt: string;
  updatedAt: string;
};

export type CompanyTemplateRecord = {
  id: string;
  tenantId: string;
  label: string;
  sourceCatalog: string;
  status: "available" | "installed";
  operatingModelId: string;
  skillIds: string[];
  agentProfileIds: string[];
  signatureStatus: "verified" | "pending" | "rejected";
  importedAt: string;
  updatedAt: string;
};

export type CompanyAssignmentSummary = {
  id: string;
  tenantId: string;
  targetType: "department" | "role" | "agent-profile";
  targetId: string;
  requiredSkillCount: number;
  optionalSkillCount: number;
  deniedSkillCount: number;
  agentProfileCount: number;
  updatedAt: string;
};

export type PublishOperatingModelInput = {
  tenantId: string;
  actorId: string;
  modelId: string;
};

export type StageOperatingModelInput = {
  tenantId: string;
  actorId: string;
  modelId: string;
  owner: string;
  policyProfile: string;
  previewUrl?: string | undefined;
};

export type UpsertDepartmentInput = {
  tenantId: string;
  actorId: string;
  departmentId: string;
  label: string;
  leadRoleId: string;
  operatingModelId: string;
  slaMinutes: number;
  allowedToolIds?: string[] | undefined;
};

export type PublishRoleInput = {
  tenantId: string;
  actorId: string;
  roleId: string;
  label: string;
  capabilities: string[];
  escalationQueue: string;
};

export type SubmitWorkIntakeInput = {
  tenantId: string;
  actorId: string;
  departmentId: string;
  title: string;
  description: string;
  idempotencyKey: string;
  collectionIds?: string[] | undefined;
};

export type SubmitWorkIntakeResult = {
  ok: true;
  intakeId: string;
  status: CompanyWorkIntake["status"];
  duplicate: boolean;
  aiRunId: string | null;
  issueId: string | null;
  runtimeSessionId: string | null;
  diagnosticId: string | null;
  evalGateStatus: CompanyWorkQueue["evalGateStatus"];
};

export type RollbackOperatingModelInput = {
  tenantId: string;
  actorId: string;
  modelId: string;
  targetRevision: number;
};

export type InstallCompanyTemplateInput = {
  tenantId: string;
  actorId: string;
  templateId: string;
  label: string;
  sourceCatalog: string;
  operatingModelId: string;
  signatureStatus?: CompanyTemplateRecord["signatureStatus"] | undefined;
};

type CompanyState = {
  operatingModels: CompanyOperatingModel[];
  departments: CompanyDepartment[];
  roles: CompanyRole[];
  workIntakes: CompanyWorkIntake[];
  operatingModelRevisions: CompanyOperatingModelRevision[];
  templates: CompanyTemplateRecord[];
  assignmentSummaries: CompanyAssignmentSummary[];
};

type CompanySkillAssignment = SkillAssignmentRecord;
type CompanyAgentProfile = AgentProfileRecord;

const companyStateFile = "company-builder-core.json";

function seedCompanyState(): CompanyState {
  return normalizeCompanyState({
    operatingModels: [
      {
        id: "operating-model:pack0",
        tenantId: "tenant-platform",
        label: "Pack 0 Governed Company",
        version: 1,
        status: "published",
        departmentIds: ["department:ops", "department:finance"],
        roleIds: ["role:ops-lead", "role:finance-lead"],
        knowledgeCollectionIds: ["memory-collection:ops", "memory-collection:kb"],
        evalDatasetId: "eval-dataset:ops-safety",
        releaseGateSubjectId: "company-builder-core@0.1.0",
        workflowDefinitionKey: "company-work-intake",
        publishedAt: "2026-04-22T07:00:00.000Z",
        createdAt: "2026-04-22T06:45:00.000Z",
        updatedAt: "2026-04-22T07:00:00.000Z"
      }
    ],
    departments: [
      {
        id: "department:ops",
        tenantId: "tenant-platform",
        label: "Operations",
        status: "active",
        queueId: "queue:ops",
        leadRoleId: "role:ops-lead",
        operatingModelId: "operating-model:pack0",
        slaMinutes: 90,
        allowedToolIds: ["crm.contacts.list"],
        createdAt: "2026-04-22T06:45:00.000Z",
        updatedAt: "2026-04-22T06:45:00.000Z"
      },
      {
        id: "department:finance",
        tenantId: "tenant-platform",
        label: "Finance",
        status: "active",
        queueId: "queue:finance",
        leadRoleId: "role:finance-lead",
        operatingModelId: "operating-model:pack0",
        slaMinutes: 60,
        allowedToolIds: ["crm.contacts.list", "finance.invoices.approve"],
        createdAt: "2026-04-22T06:45:00.000Z",
        updatedAt: "2026-04-22T06:45:00.000Z"
      }
    ],
    roles: [
      {
        id: "role:ops-lead",
        tenantId: "tenant-platform",
        label: "Ops Lead",
        status: "published",
        capabilities: ["queue.manage", "work.approve", "knowledge.review"],
        escalationQueue: "company-ops-escalations",
        createdAt: "2026-04-22T06:45:00.000Z",
        updatedAt: "2026-04-22T06:45:00.000Z"
      },
      {
        id: "role:finance-lead",
        tenantId: "tenant-platform",
        label: "Finance Lead",
        status: "published",
        capabilities: ["queue.manage", "finance.approve", "work.escalate"],
        escalationQueue: "company-finance-escalations",
        createdAt: "2026-04-22T06:45:00.000Z",
        updatedAt: "2026-04-22T06:45:00.000Z"
      }
    ],
    workIntakes: [
      {
        id: "work-intake:ops-morning",
        tenantId: "tenant-platform",
        operatingModelId: "operating-model:pack0",
        departmentId: "department:ops",
        requesterId: "actor-admin",
        title: "Morning queue review",
        description: "Summarize overnight escalations and prepare the morning operator handoff.",
        idempotencyKey: "seed-ops-morning",
        status: "completed",
        aiRunId: "run:ops-triage:001",
        issueId: null,
        runtimeSessionId: null,
        workflowState: "completed",
        diagnosticId: null,
        evalGateId: null,
        duplicateOf: null,
        createdAt: "2026-04-22T07:10:00.000Z",
        updatedAt: "2026-04-22T07:20:00.000Z"
      },
      {
        id: "work-intake:finance-approval",
        tenantId: "tenant-platform",
        operatingModelId: "operating-model:pack0",
        departmentId: "department:finance",
        requesterId: "actor-admin",
        title: "Finance exception review",
        description: "Review finance exception and wait for approval before mutation.",
        idempotencyKey: "seed-finance-approval",
        status: "waiting-approval",
        aiRunId: "run:ops-triage:002",
        issueId: null,
        runtimeSessionId: null,
        workflowState: "approval_pending",
        diagnosticId: null,
        evalGateId: null,
        duplicateOf: null,
        createdAt: "2026-04-22T07:25:00.000Z",
        updatedAt: "2026-04-22T07:30:00.000Z"
      }
    ],
    operatingModelRevisions: [
      {
        id: "operating-model-revision:pack0:v1",
        tenantId: "tenant-platform",
        operatingModelId: "operating-model:pack0",
        revision: 1,
        stage: "published",
        rollbackTarget: null,
        owner: "actor-admin",
        policyProfile: "policy.company.default",
        previewUrl: "/apps/company-builder",
        diff: ["initial revision"],
        testEvidence: ["pass:eval-gate:company-builder-core:v1", "pass:knowledge-freshness:pack0"],
        publishApprovalState: "approved",
        createdAt: "2026-04-22T07:00:00.000Z",
        updatedAt: "2026-04-22T07:00:00.000Z"
      }
    ],
    templates: [
      {
        id: "company-template:pack0-governed-ops",
        tenantId: "tenant-platform",
        label: "Pack 0 Governed Ops",
        sourceCatalog: "catalogs/gutu-plugins/channels/next.json",
        status: "installed",
        operatingModelId: "operating-model:pack0",
        skillIds: ["skill:finance-approval"],
        agentProfileIds: ["agent-profile:finance-reviewer"],
        signatureStatus: "verified",
        importedAt: "2026-04-22T07:05:00.000Z",
        updatedAt: "2026-04-22T07:05:00.000Z"
      }
    ],
    assignmentSummaries: []
  });
}

function loadCompanyState(): CompanyState {
  return normalizeCompanyState(loadJsonState(companyStateFile, seedCompanyState));
}

function persistCompanyState(updater: (state: CompanyState) => CompanyState): CompanyState {
  return normalizeCompanyState(
    updateJsonState(companyStateFile, seedCompanyState, (state) => updater(normalizeCompanyState(state as CompanyState)))
  );
}

export function listOperatingModels(): CompanyOperatingModel[] {
  return loadCompanyState().operatingModels.sort((left, right) => left.label.localeCompare(right.label));
}

export function listDepartments(): CompanyDepartment[] {
  return loadCompanyState().departments.sort((left, right) => left.label.localeCompare(right.label));
}

export function listRoles(): CompanyRole[] {
  return loadCompanyState().roles.sort((left, right) => left.label.localeCompare(right.label));
}

export function listWorkQueues(): CompanyWorkQueue[] {
  return buildWorkQueues(loadCompanyState());
}

export function listWorkIntakes(): CompanyWorkIntake[] {
  return loadCompanyState().workIntakes.sort((left, right) => right.createdAt.localeCompare(left.createdAt));
}

export function listOperatingModelRevisions(): CompanyOperatingModelRevision[] {
  return loadCompanyState().operatingModelRevisions.sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
}

export function listCompanyTemplates(): CompanyTemplateRecord[] {
  return loadCompanyState().templates.sort((left, right) => left.label.localeCompare(right.label));
}

export function listCompanyAssignmentSummaries(): CompanyAssignmentSummary[] {
  return loadCompanyState().assignmentSummaries.sort((left, right) => left.targetId.localeCompare(right.targetId));
}

export function getCompanyOverview() {
  const state = loadCompanyState();
  const queues = buildWorkQueues(state);
  const intakes = listWorkIntakes();
  const skills = listSkills();
  const agentProfiles = listAgentProfiles();
  const integrations = getIntegrationOverview();
  const automation = getAutomationOverview();
  const execution = getExecutionOverview();
  const collaborationIssues = listIssues();
  const collaborationSessions = listIssueSessions();
  const runtimeBridge = getRuntimeBridgeOverview();

  return {
    totals: {
      operatingModels: state.operatingModels.length,
      departments: state.departments.length,
      roles: state.roles.length,
      workIntakes: intakes.length,
      waitingApprovals: intakes.filter((intake) => intake.status === "waiting-approval").length,
      recovery: intakes.filter((intake) => intake.status === "recovery").length,
      templates: state.templates.length,
      assignmentTargets: state.assignmentSummaries.length,
      governedSkills: skills.length,
      agentProfiles: agentProfiles.length,
      connectors: integrations.totals.connectors,
      routines: automation.totals.routines,
      executionWorkspaces: execution.totals.workspaces,
      collaborationIssues: collaborationIssues.length,
      blockedIssues: queues.reduce((sum, queue) => sum + queue.blockedIssues, 0),
      inboxItems: queues.reduce((sum, queue) => sum + queue.inboxItems, 0),
      deadLetters: queues.reduce((sum, queue) => sum + queue.deadLetters, 0),
      resumableSessions: collaborationSessions.filter((session) => session.status === "resumable").length,
      runtimeBridges: runtimeBridge.totals.runtimes,
      runtimePolicyWarnings: queues.reduce((sum, queue) => sum + queue.runtimePolicyWarnings, 0)
    },
    queues
  };
}

export function stageOperatingModelRevision(input: StageOperatingModelInput) {
  normalizeActionInput(input);
  const now = new Date().toISOString();
  const nextState = persistCompanyState((state) => {
    const model = state.operatingModels.find((entry) => entry.id === input.modelId && entry.tenantId === input.tenantId);
    if (!model) {
      throw new Error(`Unknown operating model '${input.modelId}'.`);
    }

    const latestRevision = state.operatingModelRevisions
      .filter((entry) => entry.operatingModelId === model.id && entry.tenantId === input.tenantId)
      .sort((left, right) => right.revision - left.revision)[0];
    const nextRevisionNumber = (latestRevision?.revision ?? model.version) + 1;
    const evidence = buildRevisionEvidence(state, model);
    const contract = stageBuilderRevision(
      toBuilderPublishContract(model.id, latestRevision ?? null),
      nextRevisionNumber,
      {
        owner: input.owner,
        policyProfile: input.policyProfile,
        previewUrl: input.previewUrl ?? "/apps/company-builder",
        testEvidence: evidence,
        diff: diffBuilderPayload(
          buildOperatingModelSnapshot(model, state, latestRevision?.revision ?? model.version),
          buildOperatingModelSnapshot(model, state, nextRevisionNumber)
        ),
        publishApprovalRequired: true
      }
    );
    const revision: CompanyOperatingModelRevision = {
      id: `operating-model-revision:${slugify(model.id)}:v${nextRevisionNumber}`,
      tenantId: input.tenantId,
      operatingModelId: model.id,
      revision: nextRevisionNumber,
      stage: contract.stage ?? "staged",
      rollbackTarget: contract.rollbackTarget ?? null,
      owner: contract.owner ?? input.owner,
      policyProfile: contract.policyProfile ?? input.policyProfile,
      previewUrl: contract.previewUrl ?? null,
      diff: [...(contract.diff ?? [])],
      testEvidence: (contract.testEvidence ?? []).map((entry) => `${entry.passed ? "pass" : "fail"}:${entry.id}`),
      publishApprovalState: contract.publishApproval?.state ?? "pending",
      createdAt: latestRevision?.createdAt ?? now,
      updatedAt: now
    };

    return {
      ...state,
      operatingModelRevisions: [revision, ...state.operatingModelRevisions.filter((entry) => entry.id !== revision.id)]
    };
  });

  const revision = nextState.operatingModelRevisions.find((entry) => entry.operatingModelId === input.modelId)!;
  const simulation = simulateBuilderPublish(toBuilderPublishContract(input.modelId, revision));
  return {
    ok: true as const,
    revisionId: revision.id,
    stage: revision.stage,
    canPublish: simulation.canPublish
  };
}

export function publishOperatingModel(input: PublishOperatingModelInput) {
  normalizeActionInput(input);
  const nextState = persistCompanyState((state) => {
    const model = state.operatingModels.find((entry) => entry.id === input.modelId && entry.tenantId === input.tenantId);
    if (!model) {
      throw new Error(`Unknown operating model '${input.modelId}'.`);
    }
    const releaseGate = resolveReleaseGate(model.releaseGateSubjectId);
    if (releaseGate && releaseGate.status === "blocked") {
      throw new Error("Company Builder release gate is blocked; publish cannot continue.");
    }
    const latestRevision =
      state.operatingModelRevisions
        .filter((entry) => entry.operatingModelId === model.id && entry.tenantId === input.tenantId)
        .sort((left, right) => right.revision - left.revision)[0] ?? null;
    const candidateContract =
      latestRevision?.stage === "staged"
        ? toBuilderPublishContract(model.id, latestRevision)
        : stageBuilderRevision(toBuilderPublishContract(model.id, latestRevision), model.version + 1, {
            owner: input.actorId,
            policyProfile: "policy.company.default",
            previewUrl: "/apps/company-builder",
            testEvidence: buildRevisionEvidence(state, model),
            diff: diffBuilderPayload(
              buildOperatingModelSnapshot(model, state, model.version),
              buildOperatingModelSnapshot(model, state, model.version + 1)
            ),
            publishApprovalRequired: false
          });
    const blockers = simulateBuilderPublish(candidateContract).blockers;
    if (blockers.length > 0) {
      throw new Error(`Operating model publish blocked: ${blockers.join("; ")}`);
    }
    const publishContract = publishBuilderRevision(candidateContract, { approverId: input.actorId });
    const publishedRevisionNumber = publishContract.publishedRevision ?? model.version + 1;
    const publishedRevision: CompanyOperatingModelRevision = {
      id: `operating-model-revision:${slugify(model.id)}:v${publishedRevisionNumber}`,
      tenantId: input.tenantId,
      operatingModelId: model.id,
      revision: publishedRevisionNumber,
      stage: "published",
      rollbackTarget: publishContract.rollbackTarget ?? latestRevision?.rollbackTarget ?? null,
      owner: publishContract.owner ?? latestRevision?.owner ?? input.actorId,
      policyProfile: publishContract.policyProfile ?? latestRevision?.policyProfile ?? "policy.company.default",
      previewUrl: publishContract.previewUrl ?? latestRevision?.previewUrl ?? "/apps/company-builder",
      diff: [...(publishContract.diff ?? latestRevision?.diff ?? [])],
      testEvidence: (publishContract.testEvidence ?? []).map((entry) => `${entry.passed ? "pass" : "fail"}:${entry.id}`),
      publishApprovalState: publishContract.publishApproval?.state ?? "approved",
      createdAt: latestRevision?.createdAt ?? model.createdAt,
      updatedAt: new Date().toISOString()
    };

    return {
      ...state,
      operatingModels: state.operatingModels.map((model) =>
        model.id !== input.modelId || model.tenantId !== input.tenantId
          ? model
          : {
              ...model,
              status: "published",
              version: publishedRevisionNumber,
              publishedAt: new Date().toISOString(),
              updatedAt: new Date().toISOString()
            }
      ),
      operatingModelRevisions: [
        publishedRevision,
        ...state.operatingModelRevisions.filter((entry) => entry.id !== publishedRevision.id)
      ]
    };
  });

  const model = nextState.operatingModels.find((entry) => entry.id === input.modelId)!;
  queueNotificationMessage({
    messageId: `message:${model.id}:publish`,
    tenantId: input.tenantId,
    actorId: input.actorId,
    channel: "in-app",
    recipientRef: "queue:company-builder",
    directAddress: "/admin/company/overview",
    title: "Operating model published",
    bodyText: `${model.label} is now published as version ${model.version}.`,
    deliveryMode: "immediate",
    priority: "high",
    idempotencyKey: `${model.id}:publish:${model.version}`
  });

  return {
    ok: true as const,
    modelId: model.id,
    status: model.status,
    version: model.version
  };
}

export function rollbackOperatingModelRevision(input: RollbackOperatingModelInput) {
  normalizeActionInput(input);
  const now = new Date().toISOString();
  let revisionId = "";
  const nextState = persistCompanyState((state) => {
    const model = state.operatingModels.find((entry) => entry.id === input.modelId && entry.tenantId === input.tenantId);
    if (!model) {
      throw new Error(`Unknown operating model '${input.modelId}'.`);
    }
    const latestPublished = state.operatingModelRevisions
      .filter((entry) => entry.operatingModelId === input.modelId && entry.tenantId === input.tenantId)
      .sort((left, right) => right.revision - left.revision)[0];
    if (!latestPublished) {
      throw new Error(`No operating model revisions found for '${input.modelId}'.`);
    }

    const rolledBack = rollbackBuilderRevision(toBuilderPublishContract(model.id, latestPublished), input.targetRevision);
    revisionId = latestPublished.id;
    return {
      ...state,
      operatingModels: state.operatingModels.map((entry) =>
        entry.id !== model.id
          ? entry
          : {
              ...entry,
              version: input.targetRevision,
              updatedAt: now
            }
      ),
      operatingModelRevisions: state.operatingModelRevisions.map((entry) =>
        entry.id !== latestPublished.id
          ? entry
          : {
              ...entry,
              stage: rolledBack.stage ?? "rolled-back",
              rollbackTarget: rolledBack.rollbackTarget ?? input.targetRevision,
              updatedAt: now
            }
      )
    };
  });

  return {
    ok: true as const,
    revisionId,
    version: nextState.operatingModels.find((entry) => entry.id === input.modelId)!.version
  };
}

export function upsertDepartment(input: UpsertDepartmentInput) {
  normalizeActionInput(input);
  const now = new Date().toISOString();
  const nextState = persistCompanyState((state) => {
    const operatingModel = state.operatingModels.find(
      (entry) => entry.id === input.operatingModelId && entry.tenantId === input.tenantId
    );
    if (!operatingModel) {
      throw new Error(`Unknown operating model '${input.operatingModelId}'.`);
    }

    const existing = state.departments.find((entry) => entry.id === input.departmentId && entry.tenantId === input.tenantId);
    const department: CompanyDepartment = existing
      ? {
          ...existing,
          label: input.label,
          leadRoleId: input.leadRoleId,
          operatingModelId: input.operatingModelId,
          slaMinutes: input.slaMinutes,
          allowedToolIds: input.allowedToolIds ?? existing.allowedToolIds,
          updatedAt: now
        }
      : {
          id: input.departmentId,
          tenantId: input.tenantId,
          label: input.label,
          status: "active",
          queueId: `queue:${slugify(input.label)}`,
          leadRoleId: input.leadRoleId,
          operatingModelId: input.operatingModelId,
          slaMinutes: input.slaMinutes,
          allowedToolIds: input.allowedToolIds ?? ["crm.contacts.list"],
          createdAt: now,
          updatedAt: now
        };

    const departments = [department, ...state.departments.filter((entry) => entry.id !== department.id)];
    const operatingModels = state.operatingModels.map((model) =>
      model.id !== operatingModel.id
        ? model
        : {
            ...model,
            departmentIds: [...new Set([...model.departmentIds, department.id])],
            updatedAt: now
          }
    );

    return {
      ...state,
      departments,
      operatingModels
    };
  });

  const department = nextState.departments.find((entry) => entry.id === input.departmentId)!;
  return {
    ok: true as const,
    departmentId: department.id,
    queueId: department.queueId,
    status: department.status
  };
}

export function publishRole(input: PublishRoleInput) {
  normalizeActionInput(input);
  const now = new Date().toISOString();
  const nextState = persistCompanyState((state) => {
    const existing = state.roles.find((entry) => entry.id === input.roleId && entry.tenantId === input.tenantId);
    const role: CompanyRole = existing
      ? {
          ...existing,
          label: input.label,
          status: "published",
          capabilities: [...input.capabilities],
          escalationQueue: input.escalationQueue,
          updatedAt: now
        }
      : {
          id: input.roleId,
          tenantId: input.tenantId,
          label: input.label,
          status: "published",
          capabilities: [...input.capabilities],
          escalationQueue: input.escalationQueue,
          createdAt: now,
          updatedAt: now
        };

    return {
      ...state,
      roles: [role, ...state.roles.filter((entry) => entry.id !== role.id)]
    };
  });

  const role = nextState.roles.find((entry) => entry.id === input.roleId)!;
  return {
    ok: true as const,
    roleId: role.id,
    status: role.status
  };
}

export function installCompanyTemplate(input: InstallCompanyTemplateInput) {
  normalizeActionInput(input);
  const now = new Date().toISOString();
  const nextState = persistCompanyState((state) => {
    if (input.signatureStatus === "rejected") {
      throw new Error(`Template '${input.templateId}' failed signature verification.`);
    }
    const model = state.operatingModels.find((entry) => entry.id === input.operatingModelId && entry.tenantId === input.tenantId);
    if (!model) {
      throw new Error(`Unknown operating model '${input.operatingModelId}'.`);
    }
    const departmentsForModel = state.departments.filter((entry) => model.departmentIds.includes(entry.id));
    const departmentIds = new Set(departmentsForModel.map((entry) => entry.id));
    const roleIds = new Set(model.roleIds);
    const assignments: CompanySkillAssignment[] = listSkillAssignments().filter(
      (entry) =>
        entry.tenantId === input.tenantId &&
        ((entry.targetType === "department" && departmentIds.has(entry.targetId)) ||
          (entry.targetType === "role" && roleIds.has(entry.targetId)))
    );
    const agentProfiles: CompanyAgentProfile[] = listAgentProfiles().filter(
      (profile) =>
        profile.tenantId === input.tenantId &&
        departmentsForModel.some((department) => department.label === profile.ownerDepartment)
    );
    const template: CompanyTemplateRecord = {
      id: input.templateId,
      tenantId: input.tenantId,
      label: input.label,
      sourceCatalog: input.sourceCatalog,
      status: "installed",
      operatingModelId: input.operatingModelId,
      skillIds: [...new Set(assignments.map((entry) => entry.skillId))].sort((left, right) => left.localeCompare(right)),
      agentProfileIds: agentProfiles.map((profile) => profile.id).sort((left, right) => left.localeCompare(right)),
      signatureStatus: input.signatureStatus ?? "verified",
      importedAt: now,
      updatedAt: now
    };

    return {
      ...state,
      templates: [template, ...state.templates.filter((entry) => entry.id !== template.id)]
    };
  });

  const template = nextState.templates.find((entry) => entry.id === input.templateId)!;
  return {
    ok: true as const,
    templateId: template.id,
    status: template.status,
    skillCount: template.skillIds.length,
    agentProfileCount: template.agentProfileIds.length
  };
}

export function submitWorkIntake(input: SubmitWorkIntakeInput): SubmitWorkIntakeResult {
  normalizeActionInput(input);
  const state = loadCompanyState();
  const department = state.departments.find((entry) => entry.id === input.departmentId);
  if (!department || department.tenantId !== input.tenantId) {
    throw new Error(`Unknown department '${input.departmentId}' for tenant '${input.tenantId}'.`);
  }

  const duplicate = state.workIntakes.find(
    (entry) => entry.tenantId === input.tenantId && entry.idempotencyKey === input.idempotencyKey
  );
  if (duplicate) {
    return {
      ok: true as const,
      intakeId: duplicate.id,
      status: duplicate.status,
      duplicate: true,
      aiRunId: duplicate.aiRunId,
      issueId: duplicate.issueId,
      runtimeSessionId: duplicate.runtimeSessionId,
      diagnosticId: duplicate.diagnosticId,
      evalGateStatus: resolveReleaseGate("company-builder-core@0.1.0")?.status ?? "pending"
    };
  }

  const operatingModel = state.operatingModels.find((entry) => entry.id === department.operatingModelId);
  if (!operatingModel || operatingModel.status !== "published") {
    throw new Error(`Department '${department.id}' is not attached to a published operating model.`);
  }

  const intakeId = `work-intake:${slugify(department.label)}:${state.workIntakes.length + 1}`;
  const classifyTransition = transitionWorkflowInstance({
    instanceId: `workflow:${intakeId}`,
    tenantId: input.tenantId,
    definitionKey: "company-work-intake",
    currentState: "intake",
    transition: "classify",
    actorRole: "ai-operator"
  });
  const queueTransition = transitionWorkflowInstance({
    instanceId: `workflow:${intakeId}`,
    tenantId: input.tenantId,
    definitionKey: "company-work-intake",
    currentState: classifyTransition.nextState,
    transition: "queue",
    actorRole: "ai-operator"
  });
  const startTransition = transitionWorkflowInstance({
    instanceId: `workflow:${intakeId}`,
    tenantId: input.tenantId,
    definitionKey: "company-work-intake",
    currentState: queueTransition.nextState,
    transition: "start",
    actorRole: "ai-operator"
  });
  scheduleJobExecution({
    executionId: `job:${intakeId}:classify`,
    tenantId: input.tenantId,
    jobKey: "company.work-intakes.classify",
    concurrency: 1,
    retries: 3,
    timeoutMs: 60_000,
    reason: `Classify ${department.label} work intake.`
  });

  let retrieval:
    | {
        ok: true;
        citationCount: number;
        chunkIds: string[];
        diagnosticId: string;
        degraded: boolean;
        reviewCoverage: number;
      }
    | {
        ok: true;
        citationCount: 0;
        chunkIds: [];
        diagnosticId: null;
        degraded: true;
        reviewCoverage: 0;
      };

  try {
    retrieval = retrieveTenantKnowledge({
      tenantId: input.tenantId,
      query: `${input.title}\n${input.description}`,
      collectionIds: input.collectionIds ?? operatingModel.knowledgeCollectionIds,
      workflowInstanceId: `workflow:${intakeId}`
    });
  } catch {
    retrieval = {
      ok: true,
      citationCount: 0,
      chunkIds: [],
      diagnosticId: null,
      degraded: true,
      reviewCoverage: 0
    };
  }
  const releaseGate = resolveReleaseGate(operatingModel.releaseGateSubjectId);
  const blockedByGate = releaseGate?.status === "blocked";
  const departmentAssignments = listCompanyAssignmentSummaries().find(
    (summary) => summary.targetType === "department" && summary.targetId === department.id
  );
  const skillAssignments: CompanySkillAssignment[] = listSkillAssignments();
  const agentProfiles: CompanyAgentProfile[] = listAgentProfiles();
  const requiredRoleSkillIds = skillAssignments
    .filter(
      (assignment) =>
        assignment.tenantId === input.tenantId &&
        assignment.targetType === "role" &&
        assignment.targetId === department.leadRoleId &&
        assignment.mode === "required"
    )
    .map((assignment) => assignment.skillId);
  const availableProfiles = agentProfiles.filter(
    (profile) =>
      profile.tenantId === input.tenantId &&
      (profile.ownerDepartment === department.label ||
        skillAssignments.some(
          (assignment) =>
            assignment.tenantId === input.tenantId &&
            assignment.targetType === "agent-profile" &&
            assignment.targetId === profile.id
        ))
  );
  const selectedProfile =
    availableProfiles.find((profile) => requiredRoleSkillIds.every((skillId) => profile.skillIds.includes(skillId))) ??
    availableProfiles[0] ??
    null;
  const requiresRecovery =
    retrieval.degraded ||
    blockedByGate ||
    ((departmentAssignments?.requiredSkillCount ?? 0) > 0 && selectedProfile === null);

  const projectId = `project:${slugify(department.label)}`;
  upsertIssueProject({
    tenantId: input.tenantId,
    actorId: input.actorId,
    projectId,
    label: `${department.label} Collaboration`,
    ownerKind: "user",
    ownerId: input.actorId,
    defaultQueue: department.queueId
  });

  const issueStatus = requiresRecovery ? "escalated" : riskTierFromDepartment(department) === "high" ? "waiting-human" : "open";
  const issue = createIssue({
    tenantId: input.tenantId,
    actorId: input.actorId,
    issueId: `issue:${intakeId}`,
    projectId,
    title: input.title,
    summary: input.description,
    priority: riskTierFromDepartment(department) === "high" ? "high" : "medium",
    queue: department.queueId,
    labels: [slugify(department.label), "company-intake"],
    reporterKind: "user",
    reporterId: input.actorId,
    assigneeKind: requiresRecovery ? "user" : selectedProfile ? "agent" : undefined,
    assigneeId: requiresRecovery ? department.leadRoleId : selectedProfile?.id,
    status: issueStatus
  });

  if (requiresRecovery) {
    const recoveryTransition = transitionWorkflowInstance({
      instanceId: `workflow:${intakeId}`,
      tenantId: input.tenantId,
      definitionKey: "company-work-intake",
      currentState: startTransition.nextState,
      transition: "reject",
      actorRole: "ai-operator"
    });
    scheduleJobExecution({
      executionId: `job:${intakeId}:recover`,
      tenantId: input.tenantId,
      jobKey: "company.work-intakes.recover",
      concurrency: 1,
      retries: 4,
      timeoutMs: 90_000,
      reason: blockedByGate ? "Recover after eval gate failure." : "Recover after stale or degraded knowledge retrieval."
    });
    queueNotificationMessage({
      messageId: `message:${intakeId}:recovery`,
      tenantId: input.tenantId,
      actorId: input.actorId,
      channel: "in-app",
      recipientRef: `role:${department.leadRoleId}`,
      directAddress: "/admin/company/overview",
      title: "Company work intake needs recovery",
      bodyText: blockedByGate
        ? `${input.title} was held because the release gate is blocked.`
        : selectedProfile === null && (departmentAssignments?.requiredSkillCount ?? 0) > 0
          ? `${input.title} was routed to recovery because no published agent profile satisfies the required skills.`
          : `${input.title} was routed to recovery because retrieval diagnostics are degraded.`,
      deliveryMode: "immediate",
      priority: "critical",
      idempotencyKey: `${intakeId}:recovery`
    });

    const intake = persistWorkIntake({
      id: intakeId,
      tenantId: input.tenantId,
      operatingModelId: operatingModel.id,
      departmentId: department.id,
      requesterId: input.actorId,
      title: input.title,
      description: input.description,
      idempotencyKey: input.idempotencyKey,
      status: "recovery",
      aiRunId: null,
      issueId: issue.issueId,
      runtimeSessionId: null,
      workflowState: recoveryTransition.nextState,
      diagnosticId: retrieval.diagnosticId,
      evalGateId: releaseGate?.id ?? null,
      duplicateOf: null
    });

    return {
      ok: true as const,
      intakeId: intake.id,
      status: intake.status,
      duplicate: false,
      aiRunId: intake.aiRunId,
      issueId: intake.issueId,
      runtimeSessionId: intake.runtimeSessionId,
      diagnosticId: intake.diagnosticId,
      evalGateStatus: releaseGate?.status ?? "pending"
    };
  }

  const riskTier = riskTierFromDepartment(department);
  const run = submitAgentRun({
    tenantId: input.tenantId,
    actorId: input.actorId,
    agentId: selectedProfile?.id ?? "ops-triage-agent",
    promptVersionId: "prompt-version:ops-triage:v4",
    goal: `${input.title}\n\n${input.description}`,
    allowedToolIds: department.allowedToolIds,
    executionMode: riskTier === "high" ? "strict-process" : "bounded-agent",
    processClass: `${slugify(department.label)}-work`,
    riskTier,
    slaMinutes: department.slaMinutes
  });

  const runtimeSessionId =
    selectedProfile !== null
      ? prepareRuntimeSession({
          tenantId: input.tenantId,
          actorId: input.actorId,
          sessionRecordId: `runtime-session:${intakeId}`,
          runtimeId: "runtime:local-dev",
          issueId: issue.issueId,
          agentProfileId: selectedProfile.id,
          sessionId: `session:${intakeId}`,
          workDir: `/company/${slugify(department.label)}/${slugify(input.title)}`
        }).sessionRecordId
      : null;

  let workflowState = startTransition.nextState;
  if (run.status === "waiting-approval") {
    workflowState = transitionWorkflowInstance({
      instanceId: `workflow:${intakeId}`,
      tenantId: input.tenantId,
      definitionKey: "company-work-intake",
      currentState: workflowState as "in_progress",
      transition: "request_approval",
      actorRole: "ai-operator"
    }).nextState;
  } else if (run.status === "completed") {
    const verifyTransition = transitionWorkflowInstance({
      instanceId: `workflow:${intakeId}`,
      tenantId: input.tenantId,
      definitionKey: "company-work-intake",
      currentState: workflowState as "in_progress",
      transition: "verify",
      actorRole: "ai-operator"
    });
    workflowState = transitionWorkflowInstance({
      instanceId: `workflow:${intakeId}`,
      tenantId: input.tenantId,
      definitionKey: "company-work-intake",
      currentState: verifyTransition.nextState,
      transition: "complete",
      actorRole: "ai-operator"
    }).nextState;
  }

  queueNotificationMessage({
    messageId: `message:${intakeId}:accepted`,
    tenantId: input.tenantId,
    actorId: input.actorId,
    channel: "in-app",
    recipientRef: `department:${department.id}`,
    directAddress: "/admin/company/overview",
    title: "New governed work intake",
    bodyText: `${input.title} entered ${department.label} with status ${run.status}.`,
    deliveryMode: "immediate",
    priority: run.status === "waiting-approval" ? "high" : "normal",
    idempotencyKey: `${intakeId}:accepted`
  });

  const intake = persistWorkIntake({
    id: intakeId,
    tenantId: input.tenantId,
    operatingModelId: operatingModel.id,
    departmentId: department.id,
    requesterId: input.actorId,
    title: input.title,
    description: input.description,
    idempotencyKey: input.idempotencyKey,
    status: mapRunStatus(run.status),
    aiRunId: run.runId,
    issueId: issue.issueId,
    runtimeSessionId,
    workflowState,
    diagnosticId: retrieval.diagnosticId,
    evalGateId: releaseGate?.id ?? null,
    duplicateOf: null
  });

  return {
    ok: true as const,
    intakeId: intake.id,
    status: intake.status,
    duplicate: false,
    aiRunId: intake.aiRunId,
    issueId: intake.issueId,
    runtimeSessionId: intake.runtimeSessionId,
    diagnosticId: intake.diagnosticId,
    evalGateStatus: releaseGate?.status ?? "pending"
  };
}

function persistWorkIntake(input: Omit<CompanyWorkIntake, "createdAt" | "updatedAt"> & { createdAt?: string | undefined }) {
  const now = new Date().toISOString();
  const nextState = persistCompanyState((state) => ({
    ...state,
    workIntakes: [
      {
        ...input,
        createdAt: input.createdAt ?? now,
        updatedAt: now
      },
      ...state.workIntakes.filter((entry) => entry.id !== input.id)
    ]
  }));

  return nextState.workIntakes.find((entry) => entry.id === input.id)!;
}

function normalizeCompanyState(state: CompanyState): CompanyState {
  const agentRuns = listAgentRuns();
  const assignmentSummaries = buildAssignmentSummaries(state);

  return {
    operatingModels: (state.operatingModels ?? []).map((model) => ({ ...model })),
    departments: (state.departments ?? []).map((department) => ({ ...department, allowedToolIds: [...department.allowedToolIds] })),
    roles: (state.roles ?? []).map((role) => ({ ...role, capabilities: [...role.capabilities] })),
    workIntakes: (state.workIntakes ?? []).map((intake) => {
      const linkedRun = intake.aiRunId ? agentRuns.find((run) => run.id === intake.aiRunId) : null;
      const resolvedStatus = linkedRun ? mapRuntimeStatus(linkedRun.status) : intake.status;
      const workflowState =
        linkedRun?.status === "completed"
          ? "completed"
          : linkedRun?.status === "waiting-approval"
            ? "approval_pending"
            : linkedRun?.status === "escalated"
              ? "escalated"
              : intake.workflowState;

      return {
        ...intake,
        issueId: intake.issueId ?? null,
        runtimeSessionId: intake.runtimeSessionId ?? null,
        status: resolvedStatus,
        workflowState
      };
    }),
    operatingModelRevisions: (state.operatingModelRevisions ?? []).map((revision) => ({
      ...revision,
      diff: [...revision.diff],
      testEvidence: [...revision.testEvidence]
    })),
    templates: (state.templates ?? []).map((template) => ({
      ...template,
      skillIds: [...template.skillIds],
      agentProfileIds: [...template.agentProfileIds]
    })),
    assignmentSummaries
  };
}

function buildWorkQueues(state: CompanyState): CompanyWorkQueue[] {
  const approvals = listPendingApprovals();
  const documents = listMemoryDocuments();
  const releaseGates = listReleaseGates();
  const intakes = normalizeCompanyState(state).workIntakes;
  const issues = listIssues();
  const issueDependencies = listIssueDependencies();
  const issueInbox = listIssueInbox();
  const sessions = listIssueSessions();
  const deadLetters = listAutomationDeadLetters();
  const watchedWorkspaces = listWatchedWorkspaces();

  return state.departments.map((department) => {
    const operatingModel = state.operatingModels.find((entry) => entry.id === department.operatingModelId);
    const queueIntakes = intakes.filter((entry) => entry.departmentId === department.id);
    const knowledgeDocs = documents.filter((document) =>
      operatingModel?.knowledgeCollectionIds.includes(document.collectionId)
    );
    const approvedKnowledgeDocs = knowledgeDocs.filter(
      (document) => document.reviewState === "approved" && document.promotionState === "promoted"
    );
    const knowledgeFreshness = approvedKnowledgeDocs.some((document) => document.freshnessStatus === "stale")
      ? "stale"
      : knowledgeDocs.some(
            (document) =>
              document.freshnessStatus === "stale" ||
              document.freshnessStatus === "warning" ||
              document.reviewState !== "approved"
          )
        ? "warning"
        : "healthy";
    const gateStatus =
      releaseGates
        .filter((gate) => gate.subjectId === operatingModel?.releaseGateSubjectId)
        .sort((left, right) => right.createdAt.localeCompare(left.createdAt))[0]?.status ?? "pending";
    const aiRunIds = new Set(queueIntakes.map((entry) => entry.aiRunId).filter(Boolean));
    const issueIds = new Set(queueIntakes.map((entry) => entry.issueId).filter(Boolean));
    const queueIssues = issues.filter(
      (issue) =>
        issue.queue === department.queueId &&
        issueIds.has(issue.id) &&
        issue.status !== "completed" &&
        issue.status !== "cancelled"
    );
    const blockedIssues = new Set(
      issueDependencies
        .filter((dependency) => dependency.status === "active" && issueIds.has(dependency.issueId))
        .map((dependency) => dependency.issueId)
    );
    const inboxItems = issueInbox.filter((item) => item.status !== "resolved" && issueIds.has(item.issueId));
    const resumableSessions = sessions.filter(
      (session) =>
        session.issueId !== null &&
        issueIds.has(session.issueId) &&
        (session.status === "resumable" || session.status === "attached")
    );
    const runtimePolicyWarnings = watchedWorkspaces.filter(
      (workspace) =>
        workspace.policyStatus !== "approved" &&
        resumableSessions.some(
          (session) =>
            session.runtimeId === workspace.runtimeId &&
            ((session.workspaceId !== null && session.workspaceId === workspace.workspaceId) ||
              (session.workDir !== null && session.workDir === workspace.workDir))
        )
    ).length;
    const queueDeadLetters = deadLetters.filter(
      (deadLetter) => deadLetter.status === "open" && deadLetter.inboxQueue === department.queueId
    );

    return {
      id: department.queueId,
      tenantId: department.tenantId,
      departmentId: department.id,
      label: `${department.label} Queue`,
      activeRuns: queueIntakes.filter((entry) => entry.status === "in-progress" || entry.status === "waiting-approval").length,
      pendingApprovals: approvals.filter((approval) => approval.runId && aiRunIds.has(approval.runId)).length,
      escalatedRuns: queueIntakes.filter((entry) => entry.status === "escalated").length,
      openIssues: queueIssues.length,
      blockedIssues: blockedIssues.size,
      inboxItems: inboxItems.length,
      deadLetters: queueDeadLetters.length,
      resumableSessions: resumableSessions.length,
      runtimePolicyWarnings,
      knowledgeFreshness,
      evalGateStatus: gateStatus,
      issueBoardPath: "/admin/issues",
      sessionConsolePath: "/admin/runtime/sessions",
      updatedAt: new Date().toISOString()
    };
  });
}

function resolveReleaseGate(subjectId: string) {
  return listReleaseGates()
    .filter((gate) => gate.subjectId === subjectId)
    .sort((left, right) => right.createdAt.localeCompare(left.createdAt))[0] ?? null;
}

function mapRunStatus(status: "waiting-approval" | "completed"): CompanyWorkIntake["status"] {
  return status === "waiting-approval" ? "waiting-approval" : "completed";
}

function mapRuntimeStatus(status: string): CompanyWorkIntake["status"] {
  if (status === "waiting-approval") {
    return "waiting-approval";
  }
  if (status === "completed") {
    return "completed";
  }
  if (status === "running") {
    return "in-progress";
  }
  if (status === "escalated") {
    return "escalated";
  }
  if (status === "failed") {
    return "recovery";
  }
  return "queued";
}

function riskTierFromDepartment(department: CompanyDepartment): "moderate" | "high" {
  return department.allowedToolIds.includes("finance.invoices.approve") ? "high" : "moderate";
}

function slugify(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "item";
}

function buildAssignmentSummaries(state: CompanyState): CompanyAssignmentSummary[] {
  const tenantIds = new Set([
    ...(state.departments ?? []).map((entry) => entry.tenantId),
    ...(state.roles ?? []).map((entry) => entry.tenantId)
  ]);
  const assignments: CompanySkillAssignment[] = listSkillAssignments().filter(
    (entry) => tenantIds.size === 0 || tenantIds.has(entry.tenantId)
  );
  const agentProfiles: CompanyAgentProfile[] = listAgentProfiles().filter(
    (entry) => tenantIds.size === 0 || tenantIds.has(entry.tenantId)
  );
  const now = new Date().toISOString();

  const departmentSummaries = (state.departments ?? []).map((department) => ({
    id: `assignment-summary:department:${department.id}`,
    tenantId: department.tenantId,
    targetType: "department" as const,
    targetId: department.id,
    requiredSkillCount: assignments.filter(
      (entry) => entry.targetType === "department" && entry.targetId === department.id && entry.mode === "required"
    ).length,
    optionalSkillCount: assignments.filter(
      (entry) => entry.targetType === "department" && entry.targetId === department.id && entry.mode === "optional"
    ).length,
    deniedSkillCount: assignments.filter(
      (entry) => entry.targetType === "department" && entry.targetId === department.id && entry.mode === "denied"
    ).length,
    agentProfileCount: agentProfiles.filter((profile) => profile.ownerDepartment === department.label).length,
    updatedAt: now
  }));
  const roleSummaries = (state.roles ?? []).map((role) => ({
    id: `assignment-summary:role:${role.id}`,
    tenantId: role.tenantId,
    targetType: "role" as const,
    targetId: role.id,
    requiredSkillCount: assignments.filter(
      (entry) => entry.targetType === "role" && entry.targetId === role.id && entry.mode === "required"
    ).length,
    optionalSkillCount: assignments.filter(
      (entry) => entry.targetType === "role" && entry.targetId === role.id && entry.mode === "optional"
    ).length,
    deniedSkillCount: assignments.filter(
      (entry) => entry.targetType === "role" && entry.targetId === role.id && entry.mode === "denied"
    ).length,
    agentProfileCount: 0,
    updatedAt: now
  }));
  const profileSummaries = agentProfiles.map((profile) => ({
    id: `assignment-summary:agent-profile:${profile.id}`,
    tenantId: profile.tenantId,
    targetType: "agent-profile" as const,
    targetId: profile.id,
    requiredSkillCount: assignments.filter(
      (entry) => entry.targetType === "agent-profile" && entry.targetId === profile.id && entry.mode === "required"
    ).length,
    optionalSkillCount: assignments.filter(
      (entry) => entry.targetType === "agent-profile" && entry.targetId === profile.id && entry.mode === "optional"
    ).length,
    deniedSkillCount: assignments.filter(
      (entry) => entry.targetType === "agent-profile" && entry.targetId === profile.id && entry.mode === "denied"
    ).length,
    agentProfileCount: 1,
    updatedAt: now
  }));

  return [...departmentSummaries, ...roleSummaries, ...profileSummaries];
}

function buildRevisionEvidence(state: CompanyState, model: CompanyOperatingModel): NonNullable<BuilderPublishContract["testEvidence"]> {
  const queues = buildWorkQueues(state).filter((queue) => model.departmentIds.includes(queue.departmentId));
  const releaseGate = resolveReleaseGate(model.releaseGateSubjectId);
  return [
    {
      id: releaseGate?.id ?? `eval-gate:${model.id}:missing`,
      label: "Eval gate",
      passed: releaseGate?.status !== "blocked"
    },
    {
      id: `knowledge-freshness:${model.id}`,
      label: "Knowledge freshness",
      passed: !queues.some((queue) => queue.knowledgeFreshness === "stale")
    },
    {
      id: `assignments:${model.id}`,
      label: "Skill and profile assignments",
      passed: buildAssignmentSummaries(state).some(
        (summary) =>
          (summary.targetType === "department" && model.departmentIds.includes(summary.targetId) && summary.agentProfileCount > 0) ||
          (summary.targetType === "role" && model.roleIds.includes(summary.targetId))
      )
    }
  ];
}

function buildOperatingModelSnapshot(
  model: CompanyOperatingModel,
  state: CompanyState,
  revision: number
): Record<string, unknown> {
  return {
    version: revision,
    departmentIds: [...model.departmentIds].sort((left, right) => left.localeCompare(right)),
    roleIds: [...model.roleIds].sort((left, right) => left.localeCompare(right)),
    knowledgeCollectionIds: [...model.knowledgeCollectionIds].sort((left, right) => left.localeCompare(right)),
    templateCount: (state.templates ?? []).filter((template) => template.operatingModelId === model.id).length,
    assignmentCount: buildAssignmentSummaries(state).filter(
      (summary) =>
        (summary.targetType === "department" && model.departmentIds.includes(summary.targetId)) ||
        (summary.targetType === "role" && model.roleIds.includes(summary.targetId))
    ).length,
    routineCount: listRoutines().length,
    connectorCount: listConnectors().length,
    executionWorkspaceCount: listExecutionWorkspaces().length
  };
}

function toBuilderPublishContract(
  modelId: string,
  revision: CompanyOperatingModelRevision | null
): BuilderPublishContract {
  return {
    id: modelId,
    revision: revision?.revision ?? 0,
    publishedRevision: revision?.stage === "published" ? revision.revision : revision?.rollbackTarget ?? 0,
    stage: revision?.stage ?? "draft",
    stagedRevision: revision?.stage === "staged" ? revision.revision : undefined,
    rollbackTarget: revision?.rollbackTarget ?? undefined,
    owner: revision?.owner,
    policyProfile: revision?.policyProfile,
    previewUrl: revision?.previewUrl ?? undefined,
    testEvidence: revision
      ? revision.testEvidence.map((entry) => ({
          id: entry.replace(/^(pass|fail):/, ""),
          label: entry.replace(/^(pass|fail):/, ""),
          passed: entry.startsWith("pass:")
        }))
      : [],
    diff: revision?.diff ?? [],
    publishApproval: revision
      ? {
          required: true,
          state: revision.publishApprovalState
        }
      : {
          required: true,
          state: "pending"
        }
  };
}
