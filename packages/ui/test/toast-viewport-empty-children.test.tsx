// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { ToastBanner, ToastViewport } from "../src/components/ToastBanner.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

it("an empty toast list renders no notifications viewport", () => {
  harness.render(<ToastViewport>{[]}</ToastViewport>);
  expect(harness.container?.querySelector("[aria-label='Notifications']")).toBeNull();
});

it("a toast list of only null and false entries renders no notifications viewport", () => {
  harness.render(<ToastViewport>{[null, false]}</ToastViewport>);
  expect(harness.container?.querySelector("[aria-label='Notifications']")).toBeNull();
});

it("a real toast still renders inside the notifications viewport", () => {
  harness.render(
    <ToastViewport>
      <ToastBanner message="Saved" />
    </ToastViewport>,
  );
  const viewport = harness.container?.querySelector("[aria-label='Notifications']");
  expect(viewport).not.toBeNull();
  expect(viewport?.textContent).toContain("Saved");
});
