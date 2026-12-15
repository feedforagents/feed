// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { PostCardSkeleton, Skeleton, WidgetPanelSkeleton } from "../src/components/Skeleton.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("keeps Skeleton placeholders aria-hidden even when props try to override it", () => {
  harness.render(<Skeleton aria-hidden={false} />);
  expect(harness.container?.firstElementChild?.getAttribute("aria-hidden")).toBe("true");
  harness.render(<PostCardSkeleton aria-hidden={false} />);
  expect(harness.container?.firstElementChild?.getAttribute("aria-hidden")).toBe("true");
  harness.render(<WidgetPanelSkeleton aria-hidden={false} />);
  expect(harness.container?.firstElementChild?.getAttribute("aria-hidden")).toBe("true");
});
it("still renders a plain Skeleton aria-hidden", () => {
  harness.render(<Skeleton />);
  expect(harness.container?.firstElementChild?.getAttribute("aria-hidden")).toBe("true");
  expect(harness.container?.firstElementChild?.getAttribute("class")).toContain("animate-pulse");
});
