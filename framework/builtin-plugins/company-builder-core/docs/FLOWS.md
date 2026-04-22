# Company Builder Core Flows

## `company.work-intakes.submit`

1. Validate department ownership and tenant boundary.
2. Reject duplicates by idempotency key.
3. Transition the company intake workflow through classify, queue, and start.
4. Retrieve governed knowledge from `ai-rag`.
5. Check the latest company-pack release gate from `ai-evals`.
6. Route degraded knowledge or blocked gates into recovery with a notification.
7. Submit a governed AI run through `ai-core`.
8. Mirror approval or completion state back into the company workflow and queue view.
