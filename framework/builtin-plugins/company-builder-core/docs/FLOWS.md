# Company Builder Core Flows

## Happy paths

- `company.operating-models.publish`: Governed action exported by this plugin.
- `company.operating-models.stage`: Governed action exported by this plugin.
- `company.departments.upsert`: Governed action exported by this plugin.
- `company.roles.publish`: Governed action exported by this plugin.
- `company.work-intakes.submit`: Governed action exported by this plugin.
- `company.operating-models.rollback`: Governed action exported by this plugin.
- `company.templates.install`: Governed action exported by this plugin.

## Operational scenario matrix

- No operational scenario catalog is exported today.

## Action-level flows

### `company.operating-models.publish`

Governed action exported by this plugin.

Permission: `company.operating-models.publish`

Business purpose: Expose the plugin’s write boundary through a validated, auditable action contract.

Preconditions:

- Caller input must satisfy the action schema exported by the plugin.
- The caller must satisfy the declared permission and any host-level installation constraints.
- Integration should honor the action’s idempotent semantics.

Side effects:

- Mutates or validates state owned by `company.operating-models`, `company.departments`, `company.roles`, `company.work-queues`, `company.operating-model-revisions`, `company.templates`, `company.assignment-summaries`.

Forbidden shortcuts:

- Do not bypass the action contract with undocumented service mutations in application code.
- Do not document extra hooks, retries, or lifecycle semantics unless they are explicitly exported here.


### `company.operating-models.stage`

Governed action exported by this plugin.

Permission: `company.operating-models.stage`

Business purpose: Expose the plugin’s write boundary through a validated, auditable action contract.

Preconditions:

- Caller input must satisfy the action schema exported by the plugin.
- The caller must satisfy the declared permission and any host-level installation constraints.
- Integration should honor the action’s idempotent semantics.

Side effects:

- Mutates or validates state owned by `company.operating-models`, `company.departments`, `company.roles`, `company.work-queues`, `company.operating-model-revisions`, `company.templates`, `company.assignment-summaries`.

Forbidden shortcuts:

- Do not bypass the action contract with undocumented service mutations in application code.
- Do not document extra hooks, retries, or lifecycle semantics unless they are explicitly exported here.


### `company.departments.upsert`

Governed action exported by this plugin.

Permission: `company.departments.upsert`

Business purpose: Expose the plugin’s write boundary through a validated, auditable action contract.

Preconditions:

- Caller input must satisfy the action schema exported by the plugin.
- The caller must satisfy the declared permission and any host-level installation constraints.
- Integration should honor the action’s idempotent semantics.

Side effects:

- Mutates or validates state owned by `company.operating-models`, `company.departments`, `company.roles`, `company.work-queues`, `company.operating-model-revisions`, `company.templates`, `company.assignment-summaries`.

Forbidden shortcuts:

- Do not bypass the action contract with undocumented service mutations in application code.
- Do not document extra hooks, retries, or lifecycle semantics unless they are explicitly exported here.


### `company.roles.publish`

Governed action exported by this plugin.

Permission: `company.roles.publish`

Business purpose: Expose the plugin’s write boundary through a validated, auditable action contract.

Preconditions:

- Caller input must satisfy the action schema exported by the plugin.
- The caller must satisfy the declared permission and any host-level installation constraints.
- Integration should honor the action’s idempotent semantics.

Side effects:

- Mutates or validates state owned by `company.operating-models`, `company.departments`, `company.roles`, `company.work-queues`, `company.operating-model-revisions`, `company.templates`, `company.assignment-summaries`.

Forbidden shortcuts:

- Do not bypass the action contract with undocumented service mutations in application code.
- Do not document extra hooks, retries, or lifecycle semantics unless they are explicitly exported here.


### `company.work-intakes.submit`

Governed action exported by this plugin.

Permission: `company.work-intakes.submit`

Business purpose: Expose the plugin’s write boundary through a validated, auditable action contract.

Preconditions:

- Caller input must satisfy the action schema exported by the plugin.
- The caller must satisfy the declared permission and any host-level installation constraints.
- Integration should honor the action’s idempotent semantics.

Side effects:

- Mutates or validates state owned by `company.operating-models`, `company.departments`, `company.roles`, `company.work-queues`, `company.operating-model-revisions`, `company.templates`, `company.assignment-summaries`.

Forbidden shortcuts:

- Do not bypass the action contract with undocumented service mutations in application code.
- Do not document extra hooks, retries, or lifecycle semantics unless they are explicitly exported here.


### `company.operating-models.rollback`

Governed action exported by this plugin.

Permission: `company.operating-models.rollback`

Business purpose: Expose the plugin’s write boundary through a validated, auditable action contract.

Preconditions:

- Caller input must satisfy the action schema exported by the plugin.
- The caller must satisfy the declared permission and any host-level installation constraints.
- Integration should honor the action’s idempotent semantics.

Side effects:

- Mutates or validates state owned by `company.operating-models`, `company.departments`, `company.roles`, `company.work-queues`, `company.operating-model-revisions`, `company.templates`, `company.assignment-summaries`.

Forbidden shortcuts:

- Do not bypass the action contract with undocumented service mutations in application code.
- Do not document extra hooks, retries, or lifecycle semantics unless they are explicitly exported here.


### `company.templates.install`

Governed action exported by this plugin.

Permission: `company.templates.install`

Business purpose: Expose the plugin’s write boundary through a validated, auditable action contract.

Preconditions:

- Caller input must satisfy the action schema exported by the plugin.
- The caller must satisfy the declared permission and any host-level installation constraints.
- Integration should honor the action’s idempotent semantics.

Side effects:

- Mutates or validates state owned by `company.operating-models`, `company.departments`, `company.roles`, `company.work-queues`, `company.operating-model-revisions`, `company.templates`, `company.assignment-summaries`.

Forbidden shortcuts:

- Do not bypass the action contract with undocumented service mutations in application code.
- Do not document extra hooks, retries, or lifecycle semantics unless they are explicitly exported here.


## Cross-package interactions

- Direct dependencies: `auth-core`, `org-tenant-core`, `role-policy-core`, `audit-core`, `ai-skills-core`, `ai-core`, `ai-rag`, `ai-evals`, `integration-core`, `issues-core`, `automation-core`, `execution-workspaces-core`, `jobs-core`, `workflow-core`, `notifications-core`, `runtime-bridge-core`
- Requested capabilities: `ui.register.admin`, `api.rest.mount`, `data.write.company`, `jobs.execute.ai`, `workflow.execute.ai`, `notifications.enqueue.ai`
- Integration model: Actions+Resources+Jobs+UI
- ERPNext doctypes used as parity references: none declared
- Recovery ownership should stay with the host orchestration layer when the plugin does not explicitly export jobs, workflows, or lifecycle events.
