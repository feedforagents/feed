// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Label } from "../src/components/Label.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("an empty Label row renders nothing", () => {
  harness.render(<Label htmlFor="x">{null}</Label>);
  expect(harness.container?.querySelector('label')).toBeNull();
  harness.render(<Label htmlFor="x">   </Label>);
  expect(harness.container?.querySelector('label')).toBeNull();
  harness.render(<Label htmlFor="x">Name</Label>);
  expect(harness.container?.textContent).toContain("Name");
});
