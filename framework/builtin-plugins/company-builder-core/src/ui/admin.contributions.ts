import {
  defineAdminNav,
  defineBuilder,
  defineCommand,
  definePage,
  defineWorkspace,
  defineZoneLaunch,
  type AdminContributionRegistry
} from "@platform/admin-contracts";

import { CompanyBuilderPage } from "./admin/company-builder.page";
import { DepartmentBuilderPage } from "./admin/department-builder.page";
import { CompanyOverviewPage } from "./admin/main.page";

export const adminContributions: Pick<
  AdminContributionRegistry,
  "workspaces" | "nav" | "pages" | "builders" | "zoneLaunchers" | "commands"
> = {
  workspaces: [
    defineWorkspace({
      id: "company",
      label: "Company",
      icon: "building-2",
      description: "Operator-facing company control room for governed departments and AI work.",
      permission: "company.work-queues.read",
      homePath: "/admin/company/overview",
      quickActions: ["company.open.overview", "company.open.builder", "company.open.department-builder"]
    })
  ],
  nav: [
    defineAdminNav({
      workspace: "company",
      group: "operations",
      items: [
        {
          id: "company.overview",
          label: "Control Room",
          icon: "layout-dashboard",
          to: "/admin/company/overview",
          permission: "company.work-queues.read"
        }
      ]
    }),
    defineAdminNav({
      workspace: "tools",
      group: "builders",
      items: [
        {
          id: "tools.company-builder",
          label: "Company Builder",
          icon: "building",
          to: "/admin/tools/company-builder",
          permission: "company.builders.use"
        },
        {
          id: "tools.department-builder",
          label: "Department Builder",
          icon: "users-round",
          to: "/admin/tools/department-builder",
          permission: "company.builders.use"
        }
      ]
    })
  ],
  pages: [
    definePage({
      id: "company.overview.page",
      kind: "dashboard",
      route: "/admin/company/overview",
      label: "Company Control Room",
      workspace: "company",
      group: "operations",
      permission: "company.work-queues.read",
      component: CompanyOverviewPage
    }),
    definePage({
      id: "company.builder.page",
      kind: "builder",
      route: "/admin/tools/company-builder",
      label: "Company Builder",
      workspace: "tools",
      group: "builders",
      permission: "company.builders.use",
      component: CompanyBuilderPage,
      builderId: "company-builder"
    }),
    definePage({
      id: "company.department-builder.page",
      kind: "builder",
      route: "/admin/tools/department-builder",
      label: "Department Builder",
      workspace: "tools",
      group: "builders",
      permission: "company.builders.use",
      component: DepartmentBuilderPage,
      builderId: "department-builder"
    })
  ],
  builders: [
    defineBuilder({
      id: "company-builder",
      label: "Company Builder",
      host: "admin",
      route: "/admin/tools/company-builder",
      permission: "company.builders.use",
      mode: "embedded-or-zone",
      zoneId: "company-builder-zone"
    }),
    defineBuilder({
      id: "department-builder",
      label: "Department Builder",
      host: "admin",
      route: "/admin/tools/department-builder",
      permission: "company.builders.use",
      mode: "embedded"
    })
  ],
  zoneLaunchers: [
    defineZoneLaunch({
      id: "company-builder.zone",
      zoneId: "company-builder-zone",
      route: "/apps/company-builder",
      label: "Company Builder Zone",
      permission: "company.builders.use",
      workspace: "tools",
      group: "builders",
      description: "Dense governed zone for company operating-model composition."
    })
  ],
  commands: [
    defineCommand({
      id: "company.open.overview",
      label: "Open Company Control Room",
      permission: "company.work-queues.read",
      href: "/admin/company/overview",
      keywords: ["company", "department", "queues"]
    }),
    defineCommand({
      id: "company.open.builder",
      label: "Open Company Builder",
      permission: "company.builders.use",
      href: "/admin/tools/company-builder",
      keywords: ["company", "builder", "operating model"]
    }),
    defineCommand({
      id: "company.open.department-builder",
      label: "Open Department Builder",
      permission: "company.builders.use",
      href: "/admin/tools/department-builder",
      keywords: ["department", "builder", "queue"]
    })
  ]
};
