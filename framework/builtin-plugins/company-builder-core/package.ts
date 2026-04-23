import { definePackage } from "@platform/kernel";

export default definePackage({
  id: "company-builder-core",
  kind: "ai-pack",
  version: "0.1.0",
  displayName: "Company Builder Core",
  defaultCategory: {
    id: "ai_automation",
    label: "AI & Automation",
    subcategoryId: "operating_models",
    subcategoryLabel: "Operating Models"
  },
  description: "Pack 0 operating-model layer that composes governed AI execution into departments, queues, and company builders.",
  extends: [],
  dependsOn: [
    "auth-core",
    "org-tenant-core",
    "role-policy-core",
    "audit-core",
    "ai-skills-core",
    "ai-core",
    "ai-rag",
    "ai-evals",
    "integration-core",
    "issues-core",
    "automation-core",
    "execution-workspaces-core",
    "jobs-core",
    "workflow-core",
    "notifications-core",
    "runtime-bridge-core"
  ],
  optionalWith: [],
  conflictsWith: [],
  providesCapabilities: ["company.operating-models", "company.departments", "company.roles", "company.work-queues"],
  requestedCapabilities: [
    "ui.register.admin",
    "api.rest.mount",
    "data.write.company",
    "jobs.execute.ai",
    "workflow.execute.ai",
    "notifications.enqueue.ai"
  ],
  ownsData: ["company.operating-models", "company.departments", "company.roles", "company.work-queues"],
  extendsData: [],
  slotClaims: [],
  trustTier: "first-party",
  reviewTier: "R1",
  isolationProfile: "same-process-trusted",
  compatibility: {
    framework: "^0.1.0",
    runtime: "bun>=1.3.12",
    db: ["postgres", "sqlite"]
  }
});
