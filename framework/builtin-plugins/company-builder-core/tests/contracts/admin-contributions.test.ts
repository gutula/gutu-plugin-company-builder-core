import { describe, expect, it } from "bun:test";

import { adminContributions } from "../../src/ui/admin.contributions";
import { companyBuilderZone } from "../../src/ui/zone";

describe("company builder admin contributions", () => {
  it("registers company workspace, builder routes, and governed zone launcher", () => {
    expect(adminContributions.workspaces[0]?.id).toBe("company");
    expect(adminContributions.builders[0]?.route).toBe("/admin/tools/company-builder");
    expect(adminContributions.builders[1]?.route).toBe("/admin/tools/department-builder");
    expect(adminContributions.zoneLaunchers[0]?.route).toBe("/apps/company-builder");
    expect(companyBuilderZone.mountPath).toBe("/apps/company-builder");
  });
});
