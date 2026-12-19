// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { ToastBanner, ToastViewport } from "../src/components/ToastBanner.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("renders no labelled viewport for empty toast children", () => {
  harness.render(<ToastViewport>{[]}</ToastViewport>);
  expect(harness.container?.querySelector('[aria-label="Notifications"]')).toBeNull();
  harness.render(<ToastViewport>{[null, false]}</ToastViewport>);
  expect(harness.container?.querySelector('[aria-label="Notifications"]')).toBeNull();
});
it("still renders the viewport around a real toast", () => {
  harness.render(<ToastViewport><ToastBanner message="Saved" /></ToastViewport>);
  expect(harness.container?.querySelector('[aria-label="Notifications"]')).not.toBeNull();
  expect(harness.container?.textContent).toContain("Saved");
});
