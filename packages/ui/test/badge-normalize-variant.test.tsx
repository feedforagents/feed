// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Badge } from "../src/components/Badge.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("normalizes Badge variant and falls back to secondary", () => {
  harness.render(<Badge variant={" OUTLINE " as never}>New</Badge>);
  expect(harness.container?.querySelector("span")?.className).toContain("border-border");
  harness.render(<Badge variant={"bogus" as never}>New</Badge>);
  expect(harness.container?.querySelector("span")?.className).toContain("bg-secondary");
});
it("keeps a valid Badge variant", () => {
  harness.render(<Badge variant="ok">New</Badge>);
  expect(harness.container?.querySelector("span")?.className).toContain("bg-ok/15");
});
