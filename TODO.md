# Company Builder Core TODO

**Maturity Tier:** `Hardened`

## Shipped Now

- Exports 4 governed actions: `company.operating-models.publish`, `company.departments.upsert`, `company.roles.publish`, `company.work-intakes.submit`.
- Exports staged revision, rollback, and template-install actions on top of the original Pack 0 work-intake surface.
- Owns resource contracts for operating-model revisions, templates, and assignment summaries in addition to the core company surfaces.
- Adds a company control room, a company builder, a department builder, and a governed zone launcher.
- Composes AI runs, governed skills, retrieval diagnostics, release gates, collaboration issues, runtime sessions, connectors, routines, execution workspaces, workflow transitions, jobs, and notifications into a typed company operating model.
- Routes Pack 0 work intakes into collaboration issues and resumable runtime sessions instead of leaving recovery and operator follow-up implicit.
- Exports dedicated integration and migration verification lanes for approval completion, stale-knowledge recovery, blocked eval-gate recovery, collaboration/runtime linkage, and owned schema coverage.
- Exposes queue pivots for blocked issues, inbox pressure, dead letters, and runtime policy warnings on top of Pack 0 work queues.

## Current Gaps

- The pack currently seeds a default operating model and queue fixtures; downstream products still need richer tenant provisioning flows.
- Builder publish history is now represented in operating-model revisions, but tenant bootstrap and template rollout UX can go deeper.
- Operator reporting can go deeper on approval pressure, release lineage, and stale-knowledge recovery trends.
- Template catalogs and operating-model import/export remain shallow.
- Pack 0 still depends on same-process runtime bridge behavior rather than a live external daemon fabric.

## Recommended Next

- Add emitted SQL migration assets and rollback helpers alongside the current schema-verification lane.
- Broaden the intake regression matrix beyond the current approval completion, stale-knowledge recovery, and blocked eval-gate coverage.
- Expose more explicit release lineage and promotion reporting for company-pack revisions.
- Add richer department templates, import/export, and signed pack install flows for more business domains.
- Add deeper trend and recovery reporting on top of the shipped board and runtime pivots.

## Later / Optional

- Public portal or marketplace-facing builders after the operator-first control room hardens.
- Out-of-process runtime handoff once the same-process contract surface is proven stable across tenants.
