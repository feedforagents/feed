// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Label } from "../src/components/Label.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("treats a blank Label htmlFor as absent", () => {
  harness.render(<Label htmlFor="   ">Name</Label>);
  expect(harness.container?.querySelector("label")?.getAttribute("for")).toBeNull();
});
it("trims and keeps a real Label htmlFor", () => {
  harness.render(<Label htmlFor="  name-field  ">Name</Label>);
  expect(harness.container?.querySelector("label")?.getAttribute("for")).toBe("name-field");
});
