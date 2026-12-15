// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Label } from "../src/components/Label.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("treats a blank Label htmlFor as absent and trims a padded one", () => {
  harness.render(<Label htmlFor="   ">Email</Label>);
  expect(harness.container?.querySelector("label")?.hasAttribute("for")).toBe(false);
  harness.render(<Label htmlFor=" email ">Email</Label>);
  expect(harness.container?.querySelector("label")?.getAttribute("for")).toBe("email");
});
it("keeps a valid Label htmlFor", () => {
  harness.render(<Label htmlFor="email">Email</Label>);
  expect(harness.container?.querySelector("label")?.getAttribute("for")).toBe("email");
});
