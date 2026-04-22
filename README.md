# Company Builder Core

<p align="center">
  <img src="./docs/assets/gutu-mascot.png" alt="Gutu mascot" width="220" />
</p>

Pack 0 company and department orchestration on top of the hardened governed AI core and the new skills, collaboration, runtime bridge, integration, automation, and execution control planes.

![Maturity: Hardened](https://img.shields.io/badge/Maturity-Hardened-0f766e) ![Verification: Docs+Build+Typecheck+Lint+Test+Contracts+Integration+Migrations](https://img.shields.io/badge/Verification-Docs%2BBuild%2BTypecheck%2BLint%2BTest%2BContracts%2BIntegration%2BMigrations-6b7280) ![DB: postgres+sqlite](https://img.shields.io/badge/DB-postgres%2Bsqlite-2563eb) ![Integration Model: Actions+Resources+Builders+UI](https://img.shields.io/badge/Integration%20Model-Actions%2BResources%2BBuilders%2BUI-6b7280)

## Part Of The Gutu Stack

| Aspect | Value |
| --- | --- |
| Repo kind | First-party plugin |
| Domain group | Governed AI Operating Models |
| Primary focus | company operating models, departments, roles, work queues, builder control room |
| Best when | You want a company or department layer without re-owning the lower-level AI, workflow, jobs, eval, or knowledge primitives. |
| Composes through | Actions+Resources+Builders+UI |

- The pack is layered on top of `ai-skills-core`, `ai-core`, `ai-rag`, `ai-evals`, `integration-core`, `automation-core`, `execution-workspaces-core`, `jobs-core`, `workflow-core`, and `notifications-core`.
- It does not replace the generic governed work OS. It packages that runtime into a company-builder operating model with collaboration and resumable runtime posture.

## What It Does Now

Provides Pack 0 company and department controls for governed AI work.

- Exports 7 governed actions: `company.operating-models.publish`, `company.operating-models.stage`, `company.operating-models.rollback`, `company.departments.upsert`, `company.roles.publish`, `company.work-intakes.submit`, `company.templates.install`.
- Owns 7 resource contracts: `company.operating-models`, `company.operating-model-revisions`, `company.departments`, `company.roles`, `company.work-queues`, `company.templates`, `company.assignment-summaries`.
- Adds a `company` control-room workspace plus `company-builder` and `department-builder` surfaces under `tools`.
- Mounts an optional governed zone at `/apps/company-builder`.
- Composes governed skills, release gates, retrieval diagnostics, workflow transitions, collaboration issues, runtime sessions, job scheduling, routines, connector health, execution workspaces, and notifications instead of re-implementing them locally.
- Routes Pack 0 work intakes into typed collaboration issues and resumable runtime sessions so operators can recover, resume, and audit work without losing queue state.
- Exposes queue pivots for blocked issues, inbox pressure, dead letters, and runtime policy alerts so operators can jump from Pack 0 reporting into the collaboration and runtime consoles directly.

## Maturity

**Maturity Tier:** `Hardened`

This tier is justified because the plugin ships company-level orchestration on top of durable AI, workflow, eval, and knowledge contracts, and it includes builder and control-room surfaces aligned to those contracts.

## Verified Capability Summary

- Group: **Governed AI Operating Models**
- Verification surface: **Docs+Build+Typecheck+Lint+Test+Contracts+Integration+Migrations**
- Tests discovered: **6** total files across unit, contract, integration, and migration lanes
- Integration model: **Actions+Resources+Builders+UI**
- Database support: **postgres + sqlite**

## Dependency And Compatibility Summary

| Field | Value |
| --- | --- |
| Package | `@plugins/company-builder-core` |
| Manifest ID | `company-builder-core` |
| Repo | `gutu-plugin-company-builder-core` |
| Depends On | `auth-core`, `org-tenant-core`, `role-policy-core`, `audit-core`, `ai-skills-core`, `ai-core`, `ai-rag`, `ai-evals`, `issues-core`, `runtime-bridge-core`, `integration-core`, `automation-core`, `execution-workspaces-core`, `jobs-core`, `workflow-core`, `notifications-core` |
| Requested Capabilities | `ui.register.admin`, `api.rest.mount`, `data.write.company`, `jobs.execute.ai`, `workflow.execute.ai`, `notifications.enqueue.ai` |
| Provided Capabilities | `company.operating-models`, `company.departments`, `company.roles`, `company.work-queues` |
| Runtime | bun>=1.3.12 |
| Database | postgres, sqlite |
| Integration Model | Actions+Resources+Builders+UI |

## Capability Matrix

| Surface | Count | Details |
| --- | --- | --- |
| Actions | 7 | `company.operating-models.publish`, `company.operating-models.stage`, `company.operating-models.rollback`, `company.departments.upsert`, `company.roles.publish`, `company.work-intakes.submit`, `company.templates.install` |
| Resources | 7 | `company.operating-models`, `company.operating-model-revisions`, `company.departments`, `company.roles`, `company.work-queues`, `company.templates`, `company.assignment-summaries` |
| Jobs | 0 | Reuses `jobs-core` catalogs instead of owning a local job catalog |
| Workflows | 0 | Reuses `workflow-core` typed workflows instead of owning a local workflow catalog |
| UI | Present | company control room, builder pages, assignment and template surfaces, governed zone, collaboration/runtime-aware queues |

## Quick Start For Integrators

Use this repo inside a **compatible Gutu workspace** or the **ecosystem certification workspace** so its `workspace:*` dependencies resolve honestly.

```bash
bun install
bun run build
bun run test
bun run docs:check
```

```ts
import {
  manifest,
  publishOperatingModelAction,
  stageOperatingModelAction,
  submitWorkIntakeAction,
  OperatingModelResource,
  WorkQueueResource,
  CompanyTemplateResource
} from "@plugins/company-builder-core";

console.log(manifest.id);
console.log(publishOperatingModelAction.id);
console.log(stageOperatingModelAction.id);
console.log(submitWorkIntakeAction.id);
console.log(OperatingModelResource.id, WorkQueueResource.id, CompanyTemplateResource.id);
```

## Current Test Coverage

- Root verification scripts: `bun run build`, `bun run typecheck`, `bun run lint`, `bun run test`, `bun run test:contracts`, `bun run test:integration`, `bun run test:migrations`, `bun run test:unit`, `bun run docs:check`
- Unit files: 2
- Contracts files: 2
- Integration files: 1
- Migrations files: 1

## Known Boundaries And Non-Goals

- This pack does not own tenant, workflow, job, eval, retrieval, skill, connector, collaboration, runtime bridge, automation, or execution primitives. Those stay in their canonical plugins.
- It is not a public marketplace or customer portal surface in this rollout.
- It intentionally keeps runtime execution same-process for now while exposing contracts that can later move out-of-process without API breakage.

## Recommended Next Milestones

- Add deeper operator reporting for approval pressure, release lineage, template adoption, and stale-knowledge recovery.
- Broaden builder publishing workflows with compare, diff, staged rollout, and approval routing controls.
- Add richer tenant provisioning and operating-model bootstrap flows beyond the current seeded Pack 0 defaults.
- Add richer department templates and operating-model import/export once more variants are stabilized.
- Add richer release and recovery trend reporting on top of the shipped board, inbox, dead-letter, and session pivots.

## More Docs

See [DEVELOPER.md](./DEVELOPER.md), [TODO.md](./TODO.md), [SECURITY.md](./SECURITY.md), [CONTRIBUTING.md](./CONTRIBUTING.md). The internal domain sources used to build those docs live under:

- `plugins/gutu-plugin-company-builder-core/framework/builtin-plugins/company-builder-core/docs/AGENT_CONTEXT.md`
- `plugins/gutu-plugin-company-builder-core/framework/builtin-plugins/company-builder-core/docs/BUSINESS_RULES.md`
- `plugins/gutu-plugin-company-builder-core/framework/builtin-plugins/company-builder-core/docs/EDGE_CASES.md`
- `plugins/gutu-plugin-company-builder-core/framework/builtin-plugins/company-builder-core/docs/FLOWS.md`
- `plugins/gutu-plugin-company-builder-core/framework/builtin-plugins/company-builder-core/docs/GLOSSARY.md`
- `plugins/gutu-plugin-company-builder-core/framework/builtin-plugins/company-builder-core/docs/MANDATORY_STEPS.md`
