import { defineZone } from "@platform/ui-shell";

export const companyBuilderZone = defineZone({
  id: "company-builder-zone",
  adapter: "ui-zone-static",
  mountPath: "/apps/company-builder",
  assetPrefix: "/_assets/plugins/company-builder",
  authMode: "platform-session",
  telemetryNamespace: "company.builder",
  deepLinks: ["/apps/company-builder", "/apps/company-builder/departments"],
  routeOwnership: ["/apps/company-builder/*"]
});
