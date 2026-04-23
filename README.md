# Company Builder Core

<p align="center">
  <img src="./docs/assets/gutu-mascot.png" alt="Gutu mascot" width="220" />
</p>

Pack 0 operating-model layer that composes governed AI execution into departments, queues, and company builders.

![Maturity: Hardened](https://img.shields.io/badge/Maturity-Hardened-2563eb) ![Verification: Build+Typecheck+Lint+Test+Contracts+Migrations+Integration](https://img.shields.io/badge/Verification-Build%2BTypecheck%2BLint%2BTest%2BContracts%2BMigrations%2BIntegration-2563eb) ![DB: postgres+sqlite](https://img.shields.io/badge/DB-postgres%2Bsqlite-2563eb) ![Integration Model: Actions+Resources+Jobs+UI](https://img.shields.io/badge/Integration%20Model-Actions%2BResources%2BJobs%2BUI-2563eb)

## Part Of The Gutu Stack

| Aspect | Value |
| --- | --- |
| Repo kind | First-party plugin |
| Domain group | Governed AI Operating Models |
| Default category | AI & Automation / Operating Models |
| Primary focus | operating models, department builders, governed AI execution |
| Best when | You need a governed domain boundary with explicit contracts and independent release cadence. |
| Composes through | Actions+Resources+Jobs+UI |

- Gutu keeps plugins as independent repos with manifest-governed boundaries, compatibility channels, and verification lanes instead of hiding everything behind one giant mutable codebase.
- This plugin is meant to compose through explicit actions, resources, jobs, workflows, and runtime envelopes, not through undocumented hook chains.

## What It Does Now

Composes governed AI, issue, automation, workflow, and runtime primitives into operating-model packs, queues, and department-level execution surfaces.

- Exports 7 governed actions: `company.operating-models.publish`, `company.operating-models.stage`, `company.departments.upsert`, `company.roles.publish`, `company.work-intakes.submit`, `company.operating-models.rollback`, `company.templates.install`.
- Owns 7 resource contracts: `company.operating-models`, `company.departments`, `company.roles`, `company.work-queues`, `company.operating-model-revisions`, `company.templates`, `company.assignment-summaries`.
- Adds richer admin workspace contributions on top of the base UI surface.
- Defines a durable data schema contract even though no explicit SQL helper module is exported.

## Maturity

**Maturity Tier:** `Hardened`

This tier is justified because unit coverage exists, contract coverage exists, integration coverage exists, and migration coverage exists.

## Verified Capability Summary

- Domain group: **Governed AI Operating Models**
- Default category: **AI & Automation / Operating Models**
- Verification surface: **Build+Typecheck+Lint+Test+Contracts+Migrations+Integration**
- Tests discovered: **6** total files across unit, contract, integration, migration lanes
- Integration model: **Actions+Resources+Jobs+UI**
- Database support: **postgres + sqlite**

## Dependency And Compatibility Summary

| Field | Value |
| --- | --- |
| Package | `@plugins/company-builder-core` |
| Manifest ID | `company-builder-core` |
| Repo | [gutu-plugin-company-builder-core](https://github.com/gutula/gutu-plugin-company-builder-core) |
| Depends On | `auth-core`, `org-tenant-core`, `role-policy-core`, `audit-core`, `ai-skills-core`, `ai-core`, `ai-rag`, `ai-evals`, `integration-core`, `issues-core`, `automation-core`, `execution-workspaces-core`, `jobs-core`, `workflow-core`, `notifications-core`, `runtime-bridge-core` |
| Recommended Plugins | None |
| Capability Enhancing | None |
| Integration Only | None |
| Suggested Packs | None |
| Standalone Supported | Yes |
| Requested Capabilities | `ui.register.admin`, `api.rest.mount`, `data.write.company`, `jobs.execute.ai`, `workflow.execute.ai`, `notifications.enqueue.ai` |
| Provided Capabilities | `company.operating-models`, `company.departments`, `company.roles`, `company.work-queues` |
| Runtime | bun>=1.3.12 |
| Database | postgres, sqlite |
| Integration Model | Actions+Resources+Jobs+UI |

## Installation Guidance

- Required plugins: `auth-core`, `org-tenant-core`, `role-policy-core`, `audit-core`, `ai-skills-core`, `ai-core`, `ai-rag`, `ai-evals`, `integration-core`, `issues-core`, `automation-core`, `execution-workspaces-core`, `jobs-core`, `workflow-core`, `notifications-core`, `runtime-bridge-core`
- Recommended plugins: none
- Capability-enhancing plugins: none
- Integration-only plugins: none
- Suggested packs: none
- Standalone supported: yes


## Capability Matrix

| Surface | Count | Details |
| --- | --- | --- |
| Actions | 7 | `company.operating-models.publish`, `company.operating-models.stage`, `company.departments.upsert`, `company.roles.publish`, `company.work-intakes.submit`, `company.operating-models.rollback`, `company.templates.install` |
| Resources | 7 | `company.operating-models`, `company.departments`, `company.roles`, `company.work-queues`, `company.operating-model-revisions`, `company.templates`, `company.assignment-summaries` |
| Jobs | 0 | No job catalog exported |
| Workflows | 0 | No workflow catalog exported |
| UI | Present | base UI surface, admin contributions, zone or canvas extension |
| Owned Entities | 0 | No explicit domain catalog yet |
| Reports | 0 | No explicit report catalog yet |
| Exception Queues | 0 | No explicit exception queues yet |
| Operational Scenarios | 0 | No explicit operational scenario matrix yet |
| Settings Surfaces | 0 | No explicit settings surface catalog yet |
| ERPNext Refs | 0 | No direct ERPNext reference mapping declared |

## Quick Start For Integrators

Use this repo inside a **compatible Gutu workspace** or the **ecosystem certification workspace** so its `workspace:*` dependencies resolve honestly.

```bash
# from a compatible workspace that already includes this plugin's dependency graph
bun install
bun run build
bun run test
bun run docs:check
```

```ts
import { manifest, publishOperatingModelAction, OperatingModelResource, adminContributions, uiSurface } from "@plugins/company-builder-core";

console.log(manifest.id);
console.log(publishOperatingModelAction.id);
console.log(OperatingModelResource.id);
```

Use the root repo scripts for day-to-day work **after the workspace is bootstrapped**, or run the nested package directly from `framework/builtin-plugins/company-builder-core` if you need lower-level control.

## Current Test Coverage

- Root verification scripts: `bun run build`, `bun run typecheck`, `bun run lint`, `bun run test`, `bun run test:contracts`, `bun run test:integration`, `bun run test:migrations`, `bun run test:unit`, `bun run docs:check`
- Unit files: 2
- Contracts files: 2
- Integration files: 1
- Migrations files: 1

## Known Boundaries And Non-Goals

- Not a generic no-code company simulator or unrestricted agent swarm shell.
- Not a replacement for the lower-level AI, workflow, integration, and audit primitives it composes.
- Cross-plugin composition should use Gutu command, event, job, and workflow primitives. This repo should not be documented as exposing a generic WordPress-style hook system unless one is explicitly exported.

## Recommended Next Milestones

- Deepen operating-model diagnostics and release evidence as more teams rely on company-level builders to coordinate work.
- Clarify pack-versioning and migration paths before broader third-party operating-model composition is introduced.
- Broaden operating-model depth only where the current governed execution, queue, and department contracts have already stabilized.
- Add richer cross-domain observability once operator teams depend on the composed company builder surfaces daily.
- Promote important downstream reactions into explicit commands, jobs, or workflow steps instead of relying on implicit coupling.

## More Docs

See [DEVELOPER.md](./DEVELOPER.md), [TODO.md](./TODO.md), [SECURITY.md](./SECURITY.md), [CONTRIBUTING.md](./CONTRIBUTING.md). The internal domain sources used to build those docs live under:

- `plugins/gutu-plugin-company-builder-core/framework/builtin-plugins/company-builder-core/docs/AGENT_CONTEXT.md`
- `plugins/gutu-plugin-company-builder-core/framework/builtin-plugins/company-builder-core/docs/BUSINESS_RULES.md`
- `plugins/gutu-plugin-company-builder-core/framework/builtin-plugins/company-builder-core/docs/EDGE_CASES.md`
- `plugins/gutu-plugin-company-builder-core/framework/builtin-plugins/company-builder-core/docs/FLOWS.md`
- `plugins/gutu-plugin-company-builder-core/framework/builtin-plugins/company-builder-core/docs/GLOSSARY.md`
- `plugins/gutu-plugin-company-builder-core/framework/builtin-plugins/company-builder-core/docs/MANDATORY_STEPS.md`
