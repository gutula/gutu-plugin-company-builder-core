# Company Builder Core Business Rules

- Company Builder only owns company-layer data: operating models, departments, roles, and queue snapshots.
- AI execution stays canonical in `ai-core`.
- Retrieval, provenance, freshness, and review stay canonical in `ai-rag`.
- Release-gate evidence stays canonical in `ai-evals`.
- Duplicate intake submissions must resolve to the existing intake.
- Cross-tenant submissions must fail before queue state changes.
- Stale or degraded knowledge must route work into recovery rather than silently continuing.
