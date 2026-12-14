// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { SpotlightTutorial } from "../src/components/SpotlightTutorial.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

function renderTutorial(initialStep: number) {
  harness.render(<SpotlightTutorial open onOpenChange={() => {}} initialStep={initialStep} />);
  return document.body.textContent ?? "";
}

it("starts at the first step for a NaN initial step", () => {
  const text = renderTutorial(Number.NaN);
  expect(text).toContain("1 / 4");
  expect(text).toContain("Pick a Market");
  expect(text).not.toContain("NaN");
});

it("truncates a fractional initial step to a whole step", () => {
  const text = renderTutorial(1.5);
  expect(text).toContain("2 / 4");
  expect(text).toContain("Read Chart & News");
});

it("keeps a valid initial step and clamps out-of-range steps", () => {
  expect(renderTutorial(2)).toContain("3 / 4");
  expect(renderTutorial(99)).toContain("4 / 4");
  expect(renderTutorial(-2)).toContain("1 / 4");
});
