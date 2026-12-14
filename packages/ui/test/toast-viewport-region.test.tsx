// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { ToastBanner, ToastViewport } from "../src/components/ToastBanner.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

it("the toast viewport is a named region, not a generic box with an ignored label", () => {
  harness.render(
    <ToastViewport>
      <ToastBanner message="Saved" />
    </ToastViewport>,
  );

  const viewport = harness.container?.querySelector("[aria-label='Notifications']");
  expect(viewport, "toast viewport").not.toBeNull();
  expect(viewport?.getAttribute("role")).toBe("region");
  expect(viewport?.textContent).toContain("Saved");
});
