# Company Builder Core TODO

**Maturity Tier:** `Hardened`

## Shipped Now

- Exports 7 governed actions: `company.operating-models.publish`, `company.operating-models.stage`, `company.departments.upsert`, `company.roles.publish`, `company.work-intakes.submit`, `company.operating-models.rollback`, `company.templates.install`.
- Owns 7 resource contracts: `company.operating-models`, `company.departments`, `company.roles`, `company.work-queues`, `company.operating-model-revisions`, `company.templates`, `company.assignment-summaries`.
- Adds richer admin workspace contributions on top of the base UI surface.
- Defines a durable data schema contract even though no explicit SQL helper module is exported.

## Current Gaps

- No standalone plugin-owned event, job, or workflow catalog is exported yet; compose it through actions, resources, and the surrounding Gutu runtime.
- The repo does not yet export a domain parity catalog with owned entities, reports, settings surfaces, and exception queues.

## Recommended Next

- Deepen operating-model diagnostics and release evidence as more teams rely on company-level builders to coordinate work.
- Clarify pack-versioning and migration paths before broader third-party operating-model composition is introduced.
- Broaden operating-model depth only where the current governed execution, queue, and department contracts have already stabilized.
- Add richer cross-domain observability once operator teams depend on the composed company builder surfaces daily.
- Promote important downstream reactions into explicit commands, jobs, or workflow steps instead of relying on implicit coupling.

## Later / Optional

- Vertical operating-model packs, richer staffing simulations, and external business system orchestration after the baseline pack stabilizes.
