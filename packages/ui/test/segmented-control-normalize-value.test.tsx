// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { SegmentedControl } from "../src/components/SegmentedControl.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const options = [{ value: "alpha", label: "Alpha" }, { value: "beta", label: "Beta" }];
it('reads SegmentedControl value " BETA " as the beta segment', () => {
  harness.render(<SegmentedControl options={options} value=" BETA " onValueChange={() => {}} aria-label="Choice" />);
  const beta = [...(harness.container?.querySelectorAll("button") ?? [])].find((b) => b.textContent === "Beta");
  expect(beta?.getAttribute("data-state")).toBe("on");
  harness.render(<SegmentedControl options={options} value="gamma" onValueChange={() => {}} aria-label="Choice" />);
  const states = [...(harness.container?.querySelectorAll("button") ?? [])].map((b) => b.getAttribute("data-state"));
  expect(states).not.toContain("on");
});
