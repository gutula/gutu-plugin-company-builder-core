# Company Builder Core Developer Guide

**Maturity Tier:** `Hardened`

## Purpose And Architecture Role

`company-builder-core` is Pack 0 on top of the governed AI core. It turns lower-level AI, workflow, eval, jobs, notification, knowledge, skills, collaboration, runtime bridge, integrations, automation, and execution primitives into a company-operating-model layer with departments, roles, queues, templates, revisions, and builder surfaces.

## Repo Map

| Path | Purpose |
| --- | --- |
| `framework/builtin-plugins/company-builder-core` | Nested publishable plugin package. |
| `framework/builtin-plugins/company-builder-core/src` | Runtime source, actions, resources, services, and UI exports. |
| `framework/builtin-plugins/company-builder-core/tests` | Unit, contract, integration, and migration coverage. |
| `framework/builtin-plugins/company-builder-core/docs` | Internal domain-doc source set kept in sync with this guide. |
| `framework/builtin-plugins/company-builder-core/db/schema.ts` | Database schema contract for operating models, departments, roles, and queues. |

## Manifest Contract

| Field | Value |
| --- | --- |
| Package Name | `@plugins/company-builder-core` |
| Manifest ID | `company-builder-core` |
| Display Name | Company Builder Core |
| Kind | `ai-pack` |
| Trust Tier | `first-party` |
| Review Tier | `R1` |

## Dependency Graph And Capability Requests

| Field | Value |
| --- | --- |
| Depends On | `auth-core`, `org-tenant-core`, `role-policy-core`, `audit-core`, `ai-skills-core`, `ai-core`, `ai-rag`, `ai-evals`, `issues-core`, `runtime-bridge-core`, `integration-core`, `automation-core`, `execution-workspaces-core`, `jobs-core`, `workflow-core`, `notifications-core` |
| Requested Capabilities | `ui.register.admin`, `api.rest.mount`, `data.write.company`, `jobs.execute.ai`, `workflow.execute.ai`, `notifications.enqueue.ai` |
| Provides Capabilities | `company.operating-models`, `company.departments`, `company.roles`, `company.work-queues` |
| Owns Data | `company.operating-models`, `company.departments`, `company.roles`, `company.work-queues` |

## Public Integration Surfaces

| Type | ID | Notes |
| --- | --- | --- |
| Action | `company.operating-models.publish` | Publishes a company operating model once release gating allows it. |
| Action | `company.operating-models.stage` | Creates a staged operating-model revision with diff and test evidence. |
| Action | `company.operating-models.rollback` | Rolls the operating model back to a prior published revision. |
| Action | `company.departments.upsert` | Creates or updates department routing and SLA posture. |
| Action | `company.roles.publish` | Publishes company and department roles. |
| Action | `company.work-intakes.submit` | Runs the end-to-end company intake flow with retrieval, eval, workflow, AI, and notifications. |
| Action | `company.templates.install` | Installs a signed company template into Pack 0 state. |
| Resource | `company.operating-models` | Company operating-model registry. |
| Resource | `company.operating-model-revisions` | Revision history with staged publish metadata and rollback targets. |
| Resource | `company.departments` | Department registry and routing data. |
| Resource | `company.roles` | Published role surface. |
| Resource | `company.work-queues` | Queue health and pressure surface. |
| Resource | `company.templates` | Template inventory and install status. |
| Resource | `company.assignment-summaries` | Skill and agent-profile coverage summaries for departments and roles. |
| Builder | `company-builder` | Operating-model builder under `/admin/tools/company-builder`. |
| Builder | `department-builder` | Department builder under `/admin/tools/department-builder`. |

## Hooks, Events, And Orchestration

- No plugin-local hook or event bus is exported.
- Orchestration is intentionally expressed through typed service composition:
  - skill and agent-profile state from `ai-skills-core`
  - `retrieveTenantKnowledge` from `ai-rag`
  - `submitAgentRun` and approval state from `ai-core`
  - release-gate reads from `ai-evals`
  - collaboration issues and resumable issue sessions from `issues-core`
  - runtime registration and session preparation from `runtime-bridge-core`
  - connector overview from `integration-core`
  - routine overview from `automation-core`
  - execution workspace overview from `execution-workspaces-core`
  - job scheduling from `jobs-core`
  - workflow transitions from `workflow-core`
  - operator-visible messages from `notifications-core`

## Storage, Schema, And Migration Notes

- Schema file: `framework/builtin-plugins/company-builder-core/db/schema.ts`
- Owned tables cover operating models, departments, roles, queue snapshots, operating-model revisions, templates, and assignment summaries.
- Work intakes are currently persisted in the plugin state file while the contract surface settles, and each intake now carries typed collaboration issue and runtime session linkage.
- Dedicated SQL migration helpers are not exported yet.

## Failure Modes And Recovery

- Duplicate submissions reuse the existing intake instead of creating duplicate work.
- Duplicate submissions preserve the existing collaboration issue and runtime session linkage instead of forking operator context.
- Cross-tenant submissions fail before queue mutation.
- Blocked eval gates route work to recovery instead of silently continuing.
- Retrieval failures or stale knowledge degrade into recovery with operator notification.
- High-risk runs pause in `ai-core` approval state and surface back into company queues.
- Missing required skill coverage routes work to recovery instead of selecting an unsafe profile.
- Staged publishes refuse to proceed when builder evidence contains failing checks.

## Mermaid Flows

```mermaid
flowchart LR
  intake["Work intake"] --> classify["Classify in company workflow"]
  classify --> retrieve["Retrieve governed knowledge"]
  retrieve --> gate["Check release gate"]
  gate --> issue["Create collaboration issue"]
  issue --> run["Submit AI run and runtime session"]
  run --> approve["Approval wait if required"]
  approve --> verify["Verify or recover"]
  verify --> queue["Update department queue state"]
  queue --> release["Stage or publish operating-model revision"]
```

## Integration Recipes

```ts
import {
  manifest,
  publishOperatingModelAction,
  stageOperatingModelAction,
  submitWorkIntakeAction,
  adminContributions
} from "@plugins/company-builder-core";

console.log(manifest.id);
console.log(publishOperatingModelAction.id);
console.log(stageOperatingModelAction.id);
console.log(submitWorkIntakeAction.id);
console.log(adminContributions.builders.map((builder) => builder.id));
```

## Test Matrix

- Root scripts: `bun run build`, `bun run typecheck`, `bun run lint`, `bun run test`, `bun run test:contracts`, `bun run test:integration`, `bun run test:migrations`, `bun run test:unit`, `bun run docs:check`
- Unit focus: manifest stability, duplicate-intake behavior, cross-tenant rejection, publish/upsert flows, and queue collaboration/runtime metrics
- Contract focus: company workspace, builder routes, zone launcher, embedded admin page
- Integration focus: approval completion, stale-knowledge recovery, blocked eval-gate recovery, collaboration issue creation, and runtime-session linkage

## Current Truth And Recommended Next

- Current truth: Company Builder is an optional operating-model pack layered on the hardened AI core and the new skills, collaboration, runtime bridge, integration, automation, and execution surfaces.
- Recommended next: deepen tenant provisioning, template install flows, staged rollout controls, and operator reporting on approval pressure, release lineage, stale-knowledge recovery, and runtime resume posture.
