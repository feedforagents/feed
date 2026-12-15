// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { ToastBanner } from "../src/components/ToastBanner.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("reads a padded/cased destructive tone as an assertive alert", () => {
  harness.render(<ToastBanner message=" Failed " tone={" DESTRUCTIVE " as never} description="   " actionLabel="  " onAction={() => {}} />);
  const banner = harness.container?.firstElementChild;
  expect(banner?.getAttribute("role")).toBe("alert");
  expect(banner?.getAttribute("aria-live")).toBe("assertive");
  expect(banner?.textContent).toContain("Failed");
  expect(harness.container?.querySelectorAll("button")).toHaveLength(0);
  expect(harness.container?.querySelectorAll("p")).toHaveLength(1);
});
it("falls back to default tone, trims detail/action, and names a blank message", () => {
  harness.render(<ToastBanner message="  " tone={"banana" as never} description=" Detail " actionLabel=" Retry " onAction={() => {}} />);
  const banner = harness.container?.firstElementChild;
  expect(banner?.getAttribute("role")).toBe("status");
  expect(banner?.getAttribute("aria-live")).toBe("polite");
  expect(banner?.textContent).toContain("Notification");
  expect(banner?.textContent).toContain("Detail");
  expect(harness.container?.querySelector("button")?.textContent).toBe("Retry");
});
