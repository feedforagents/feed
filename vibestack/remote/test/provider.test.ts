import { describe, expect, it } from "vitest";
import type { MachineConfig } from "../machine.ts";
import { providerFor } from "../provider.ts";

const machine = (providers: MachineConfig["providers"]): MachineConfig => ({
  defaultProvider: "",
  providers,
  homeFiles: [],
  onUnavailable: "fail",
});

describe("providerFor", () => {
  it("a provider name inherited from Object.prototype is not a configured provider", () => {
    for (const provider of ["toString", "constructor", "__proto__"]) {
      expect(() => providerFor(machine({}), { provider })).toThrow("no remote provider is configured");
    }
  });

  it("a provider actually configured under such a name is still found", () => {
    const config = machine({ toString: { kind: "ssh", boxes: [] } });
    expect(providerFor(config, { provider: "toString" }).name).toBe("toString");
  });
});
