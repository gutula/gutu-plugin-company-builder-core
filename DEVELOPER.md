# Company Builder Core Developer Guide

Pack 0 operating-model layer that composes governed AI execution into departments, queues, and company builders.

**Maturity Tier:** `Hardened`

## Purpose And Architecture Role

Composes governed AI, issue, automation, workflow, and runtime primitives into operating-model packs, queues, and department-level execution surfaces.

### This plugin is the right fit when

- You need **operating models**, **department builders**, **governed AI execution** as a governed domain boundary.
- You want to integrate through declared actions, resources, jobs, workflows, and UI surfaces instead of implicit side effects.
- You need the host application to keep plugin boundaries honest through manifest capabilities, permissions, and verification lanes.

### This plugin is intentionally not

- Not a generic no-code company simulator or unrestricted agent swarm shell.
- Not a replacement for the lower-level AI, workflow, integration, and audit primitives it composes.

## Repo Map

| Path | Purpose |
| --- | --- |
| `package.json` | Root extracted-repo manifest, workspace wiring, and repo-level script entrypoints. |
| `framework/builtin-plugins/company-builder-core` | Nested publishable plugin package. |
| `framework/builtin-plugins/company-builder-core/src` | Runtime source, actions, resources, services, and UI exports. |
| `framework/builtin-plugins/company-builder-core/tests` | Unit, contract, integration, and migration coverage where present. |
| `framework/builtin-plugins/company-builder-core/docs` | Internal domain-doc source set kept in sync with this guide. |
| `framework/builtin-plugins/company-builder-core/db/schema.ts` | Database schema contract when durable state is owned. |
| `framework/builtin-plugins/company-builder-core/src/postgres.ts` | SQL migration and rollback helpers when exported. |

## Manifest Contract

| Field | Value |
| --- | --- |
| Package Name | `@plugins/company-builder-core` |
| Manifest ID | `company-builder-core` |
| Display Name | Company Builder Core |
| Domain Group | Governed AI Operating Models |
| Default Category | AI & Automation / Operating Models |
| Version | `0.1.0` |
| Kind | `ai-pack` |
| Trust Tier | `first-party` |
| Review Tier | `R1` |
| Isolation Profile | `same-process-trusted` |
| Framework Compatibility | ^0.1.0 |
| Runtime Compatibility | bun>=1.3.12 |
| Database Compatibility | postgres, sqlite |

## Dependency Graph And Capability Requests

| Field | Value |
| --- | --- |
| Depends On | `auth-core`, `org-tenant-core`, `role-policy-core`, `audit-core`, `ai-skills-core`, `ai-core`, `ai-rag`, `ai-evals`, `integration-core`, `issues-core`, `automation-core`, `execution-workspaces-core`, `jobs-core`, `workflow-core`, `notifications-core`, `runtime-bridge-core` |
| Recommended Plugins | None |
| Capability Enhancing | None |
| Integration Only | None |
| Suggested Packs | None |
| Standalone Supported | Yes |
| Requested Capabilities | `ui.register.admin`, `api.rest.mount`, `data.write.company`, `jobs.execute.ai`, `workflow.execute.ai`, `notifications.enqueue.ai` |
| Provides Capabilities | `company.operating-models`, `company.departments`, `company.roles`, `company.work-queues` |
| Owns Data | `company.operating-models`, `company.departments`, `company.roles`, `company.work-queues` |

### Dependency interpretation

- Direct plugin dependencies describe package-level coupling that must already be present in the host graph.
- Requested capabilities tell the host what platform services or sibling plugins this package expects to find.
- Provided capabilities and owned data tell integrators what this package is authoritative for.

## Public Integration Surfaces

| Type | ID / Symbol | Access / Mode | Notes |
| --- | --- | --- | --- |
| Action | `company.operating-models.publish` | Permission: `company.operating-models.publish` | Idempotent<br>Audited |
| Action | `company.operating-models.stage` | Permission: `company.operating-models.stage` | Idempotent<br>Audited |
| Action | `company.departments.upsert` | Permission: `company.departments.upsert` | Idempotent<br>Audited |
| Action | `company.roles.publish` | Permission: `company.roles.publish` | Idempotent<br>Audited |
| Action | `company.work-intakes.submit` | Permission: `company.work-intakes.submit` | Idempotent<br>Audited |
| Action | `company.operating-models.rollback` | Permission: `company.operating-models.rollback` | Idempotent<br>Audited |
| Action | `company.templates.install` | Permission: `company.templates.install` | Idempotent<br>Audited |
| Resource | `company.operating-models` | Portal disabled | Admin auto-CRUD enabled<br>Fields: `label`, `status`, `version`, `releaseGateStatus`, `updatedAt` |
| Resource | `company.departments` | Portal disabled | Admin auto-CRUD enabled<br>Fields: `label`, `status`, `queueId`, `slaMinutes`, `activeIntakes`, `updatedAt` |
| Resource | `company.roles` | Portal disabled | Admin auto-CRUD enabled<br>Fields: `label`, `status`, `capabilityCount`, `escalationQueue`, `updatedAt` |
| Resource | `company.work-queues` | Portal disabled | Admin auto-CRUD enabled<br>Fields: `label`, `activeRuns`, `pendingApprovals`, `escalatedRuns`, `openIssues`, `blockedIssues`, `inboxItems`, `deadLetters`, `resumableSessions`, `runtimePolicyWarnings`, `knowledgeFreshness`, `evalGateStatus`, `updatedAt` |
| Resource | `company.operating-model-revisions` | Portal disabled | Admin auto-CRUD enabled<br>Fields: `operatingModelId`, `revision`, `stage`, `owner`, `policyProfile`, `updatedAt` |
| Resource | `company.templates` | Portal disabled | Admin auto-CRUD enabled<br>Fields: `label`, `sourceCatalog`, `status`, `signatureStatus`, `updatedAt` |
| Resource | `company.assignment-summaries` | Portal disabled | Admin auto-CRUD enabled<br>Fields: `targetType`, `targetId`, `requiredSkillCount`, `optionalSkillCount`, `deniedSkillCount`, `agentProfileCount`, `updatedAt` |





### UI Surface Summary

| Surface | Present | Notes |
| --- | --- | --- |
| UI Surface | Yes | A bounded UI surface export is present. |
| Admin Contributions | Yes | Additional admin workspace contributions are exported. |
| Zone/Canvas Extension | Yes | A dedicated zone or canvas extension export exists. |

## Hooks, Events, And Orchestration

This plugin should be integrated through **explicit commands/actions, resources, jobs, workflows, and the surrounding Gutu event runtime**. It must **not** be documented as a generic WordPress-style hook system unless such a hook API is explicitly exported.

- No standalone plugin-owned lifecycle event feed is exported today.
- No plugin-owned job catalog is exported today.
- No plugin-owned workflow catalog is exported today.
- Recommended composition pattern: invoke actions, read resources, then let the surrounding Gutu command/event/job runtime handle downstream automation.

## Storage, Schema, And Migration Notes

- Database compatibility: `postgres`, `sqlite`
- Schema file: `framework/builtin-plugins/company-builder-core/db/schema.ts`
- SQL helper file: `framework/builtin-plugins/company-builder-core/src/postgres.ts`
- Migration lane present: Yes

The plugin does not export a dedicated SQL helper module today. Treat the schema and resources as the durable contract instead of inventing undocumented SQL behavior.

## Failure Modes And Recovery

- Action inputs can fail schema validation or permission evaluation before any durable mutation happens.
- If downstream automation is needed, the host must add it explicitly instead of assuming this plugin emits jobs.
- There is no separate lifecycle-event feed to rely on today; do not build one implicitly from internal details.
- Schema regressions are expected to show up in the migration lane and should block shipment.

## Mermaid Flows

### Primary Lifecycle

```mermaid
flowchart LR
  caller["Host or operator"] --> action["company.operating-models.publish"]
  action --> validation["Schema + permission guard"]
  validation --> service["Company Builder Core service layer"]
  service --> state["company.operating-models"]
  state --> ui["Admin contributions"]
```



## Integration Recipes

### 1. Host wiring

```ts
import { manifest, publishOperatingModelAction, OperatingModelResource, adminContributions, uiSurface } from "@plugins/company-builder-core";

export const pluginSurface = {
  manifest,
  publishOperatingModelAction,
  OperatingModelResource,
  
  
  adminContributions,
  uiSurface
};
```

Use this pattern when your host needs to register the plugin’s declared exports without reaching into internal file paths.

### 2. Action-first orchestration

```ts
import { manifest, publishOperatingModelAction } from "@plugins/company-builder-core";

console.log("plugin", manifest.id);
console.log("action", publishOperatingModelAction.id);
```

- Prefer action IDs as the stable integration boundary.
- Respect the declared permission, idempotency, and audit metadata instead of bypassing the service layer.
- Treat resource IDs as the read-model boundary for downstream consumers.

### 3. Cross-plugin composition

- Compose this plugin through action invocations and resource reads.
- If downstream automation becomes necessary, add it in the surrounding Gutu command/event/job runtime instead of assuming this plugin already exports a hook surface.

## Test Matrix

| Lane | Present | Evidence |
| --- | --- | --- |
| Build | Yes | `bun run build` |
| Typecheck | Yes | `bun run typecheck` |
| Lint | Yes | `bun run lint` |
| Test | Yes | `bun run test` |
| Unit | Yes | 2 file(s) |
| Contracts | Yes | 2 file(s) |
| Integration | Yes | 1 file(s) |
| Migrations | Yes | 1 file(s) |

### Verification commands

- `bun run build`
- `bun run typecheck`
- `bun run lint`
- `bun run test`
- `bun run test:contracts`
- `bun run test:integration`
- `bun run test:migrations`
- `bun run test:unit`
- `bun run docs:check`

## Current Truth And Recommended Next

### Current truth

- Exports 7 governed actions: `company.operating-models.publish`, `company.operating-models.stage`, `company.departments.upsert`, `company.roles.publish`, `company.work-intakes.submit`, `company.operating-models.rollback`, `company.templates.install`.
- Owns 7 resource contracts: `company.operating-models`, `company.departments`, `company.roles`, `company.work-queues`, `company.operating-model-revisions`, `company.templates`, `company.assignment-summaries`.
- Adds richer admin workspace contributions on top of the base UI surface.
- Defines a durable data schema contract even though no explicit SQL helper module is exported.

### Current gaps

- No standalone plugin-owned event, job, or workflow catalog is exported yet; compose it through actions, resources, and the surrounding Gutu runtime.
- The repo does not yet export a domain parity catalog with owned entities, reports, settings surfaces, and exception queues.

### Recommended next

- Deepen operating-model diagnostics and release evidence as more teams rely on company-level builders to coordinate work.
- Clarify pack-versioning and migration paths before broader third-party operating-model composition is introduced.
- Broaden operating-model depth only where the current governed execution, queue, and department contracts have already stabilized.
- Add richer cross-domain observability once operator teams depend on the composed company builder surfaces daily.
- Promote important downstream reactions into explicit commands, jobs, or workflow steps instead of relying on implicit coupling.

### Later / optional

- Vertical operating-model packs, richer staffing simulations, and external business system orchestration after the baseline pack stabilizes.
