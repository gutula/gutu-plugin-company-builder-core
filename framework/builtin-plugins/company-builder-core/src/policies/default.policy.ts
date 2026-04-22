import { definePolicy } from "@platform/permissions";

export const companyBuilderPolicy = definePolicy({
  id: "company-builder.default",
  rules: [
    {
      permission: "company.operating-models.read",
      allowIf: ["role:admin", "role:operator", "role:support"]
    },
    {
      permission: "company.operating-models.publish",
      allowIf: ["role:admin"],
      requireReason: true,
      audit: true
    },
    {
      permission: "company.operating-models.stage",
      allowIf: ["role:admin", "role:operator"],
      requireReason: true,
      audit: true
    },
    {
      permission: "company.operating-models.rollback",
      allowIf: ["role:admin"],
      requireReason: true,
      audit: true
    },
    {
      permission: "company.departments.read",
      allowIf: ["role:admin", "role:operator", "role:support"]
    },
    {
      permission: "company.departments.upsert",
      allowIf: ["role:admin", "role:operator"],
      requireReason: true,
      audit: true
    },
    {
      permission: "company.roles.read",
      allowIf: ["role:admin", "role:operator", "role:support"]
    },
    {
      permission: "company.roles.publish",
      allowIf: ["role:admin"],
      requireReason: true,
      audit: true
    },
    {
      permission: "company.work-queues.read",
      allowIf: ["role:admin", "role:operator", "role:support"]
    },
    {
      permission: "company.work-intakes.submit",
      allowIf: ["role:admin", "role:operator"],
      requireReason: true,
      audit: true
    },
    {
      permission: "company.templates.read",
      allowIf: ["role:admin", "role:operator", "role:support"]
    },
    {
      permission: "company.templates.install",
      allowIf: ["role:admin", "role:operator"],
      requireReason: true,
      audit: true
    },
    {
      permission: "company.builders.use",
      allowIf: ["role:admin", "role:operator"]
    }
  ]
});
