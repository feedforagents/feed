// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Checkbox } from "../src/components/Checkbox.tsx";
import { Switch } from "../src/components/Switch.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("treats a blank Checkbox and Switch name as absent", () => {
  harness.render(
    <form>
      <Checkbox aria-label="Agree" name="   " />
      <Switch aria-label="Enabled" name="  " />
    </form>,
  );
  const inputs = [...(harness.container?.querySelectorAll("input") ?? [])];
  expect(inputs.length).toBeGreaterThan(0);
  for (const input of inputs) expect(input.getAttribute("name")).toBeNull();
});
it("trims and keeps a real Checkbox and Switch name", () => {
  harness.render(
    <form>
      <Checkbox aria-label="Agree" name="  agree  " />
      <Switch aria-label="Enabled" name="  enabled  " />
    </form>,
  );
  const names = [...(harness.container?.querySelectorAll("input") ?? [])].map((input) => input.getAttribute("name"));
  expect(names).toContain("agree");
  expect(names).toContain("enabled");
});
