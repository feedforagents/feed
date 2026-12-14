// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Progress } from "../src/components/Progress.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("reads a non-finite Progress value as unknown and a bad max as 100", () => {
  harness.render(<Progress value={Number.NaN} max={0} aria-label="Upload" />);
  const el = harness.container?.querySelector('[role="progressbar"]');
  expect(el?.getAttribute("aria-valuemax")).toBe("100");
  expect(el?.getAttribute("aria-valuenow")).toBeNull();
});
it("keeps a valid Progress value and max", () => {
  harness.render(<Progress value={25} max={50} aria-label="Upload" />);
  const el = harness.container?.querySelector('[role="progressbar"]');
  expect(el?.getAttribute("aria-valuemax")).toBe("50");
  expect(el?.getAttribute("aria-valuenow")).toBe("25");
  expect((el?.firstElementChild as HTMLElement | null)?.style.transform).toBe("scaleX(0.5)");
});
