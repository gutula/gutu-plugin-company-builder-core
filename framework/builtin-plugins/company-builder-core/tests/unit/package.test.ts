import { describe, expect, it } from "bun:test";
import manifest from "../../package";

describe("plugin manifest", () => {
  it("keeps a stable package id and primary capability", () => {
    expect(manifest.id).toBe("company-builder-core");
    expect(manifest.kind).toBe("ai-pack");
    expect(manifest.providesCapabilities).toContain("company.operating-models");
  });
});
