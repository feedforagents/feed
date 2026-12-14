// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Badge } from "../src/components/Badge.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

it("renders nothing for a blank badge label", () => {
  harness.render(<Badge variant="warn">{"   "}</Badge>);
  expect(harness.container?.textContent).toBe("");
  expect(harness.container?.querySelector("span")).toBeNull();

  harness.render(<Badge>{[" ", null, false]}</Badge>);
  expect(harness.container?.querySelector("span")).toBeNull();
});

it("still renders a real label and a numeric label", () => {
  harness.render(<Badge variant="warn">At risk</Badge>);
  expect(harness.container?.textContent).toContain("At risk");

  harness.render(<Badge>{0}</Badge>);
  expect(harness.container?.textContent).toContain("0");
});

it("normalizes a miscased variant and falls back for an unknown one", () => {
  harness.render(<Badge variant={" WARN " as never}>At risk</Badge>);
  expect(harness.container?.querySelector("span")?.className).toContain("bg-warn/15");

  harness.render(<Badge variant={"bogus" as never}>Label</Badge>);
  expect(harness.container?.querySelector("span")?.className).toContain("bg-secondary");
});
