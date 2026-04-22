import { defineUiSurface } from "@platform/ui-shell";
import { CompanyOverviewPage } from "./admin/main.page";

export const uiSurface = defineUiSurface({
  embeddedPages: [
    {
      shell: "admin",
      route: "/admin/company/overview",
      component: CompanyOverviewPage,
      permission: "company.work-queues.read"
    }
  ],
  widgets: []
});
