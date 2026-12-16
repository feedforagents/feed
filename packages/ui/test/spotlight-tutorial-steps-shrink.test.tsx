// @vitest-environment happy-dom
import { act } from "react";
import { expect, it } from "vitest";
import { SpotlightTutorial, type SpotlightTutorialStep } from "../src/components/SpotlightTutorial.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();
const steps = (count: number): SpotlightTutorialStep[] =>
  Array.from({ length: count }, (_, i) => ({ id: `s${i}`, title: `Step ${i + 1}`, description: `Body ${i + 1}` }));

it("Back moves from the shown step when the step list shrinks under the current index", () => {
  harness.render(<SpotlightTutorial open onOpenChange={() => {}} steps={steps(4)} initialStep={3} />);
  expect(document.body.textContent).toContain("Step 4");
  harness.render(<SpotlightTutorial open onOpenChange={() => {}} steps={steps(2)} initialStep={3} />);
  expect(document.body.textContent).toContain("2 / 2");
  const back = [...document.querySelectorAll("button")].find((b) => b.textContent?.includes("Back"));
  expect(back).toBeDefined();
  act(() => back?.click());
  expect(document.body.textContent).toContain("Step 1");
  expect(document.body.textContent).toContain("1 / 2");
});
