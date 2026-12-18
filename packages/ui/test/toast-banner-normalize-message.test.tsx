// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { ToastBanner } from "../src/components/ToastBanner.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("a blank ToastBanner message reads as its description, once", () => {
  harness.render(<ToastBanner message="  " description="Saved" />);
  const text = harness.container?.textContent ?? "";
  expect(text.match(/Saved/g)).toHaveLength(1);
});
it("a ToastBanner with no message or description renders nothing", () => {
  harness.render(<ToastBanner message="  " />);
  expect(harness.container?.querySelector('[role="status"]')).toBeNull();
});
