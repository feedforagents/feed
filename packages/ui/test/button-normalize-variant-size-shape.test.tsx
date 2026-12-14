// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Button } from "../src/components/Button.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("normalizes Button variant, size and shape and falls back to primary/md/default", () => {
  harness.render(<Button variant={" OUTLINE " as never} size={" LG " as never} shape={" PILL " as never}>Save</Button>);
  let el = harness.container?.querySelector("button");
  expect(el?.className).toContain("border-border");
  expect(el?.className).toContain("h-10");
  expect(el?.className).toContain("rounded-full");
  harness.render(<Button variant={"bogus" as never} size={"huge" as never} shape={"square" as never}>Save</Button>);
  el = harness.container?.querySelector("button");
  expect(el?.className).toContain("bg-feed-brand");
  expect(el?.className).toContain("h-9");
  expect(el?.className).toContain("rounded-md");
});
it("keeps valid Button variant, size and shape", () => {
  harness.render(<Button variant="ghost" size="sm" shape="pill">Save</Button>);
  const el = harness.container?.querySelector("button");
  expect(el?.className).toContain("hover:bg-accent");
  expect(el?.className).toContain("h-8");
  expect(el?.className).toContain("rounded-full");
});
