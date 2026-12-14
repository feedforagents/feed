// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { PostCardSkeleton, Skeleton, WidgetPanelSkeleton } from "../src/components/Skeleton.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

it("skeletons stay hidden from assistive technology even if a caller passes aria-hidden=false", () => {
  harness.render(
    <div>
      <Skeleton aria-hidden={false} data-testid="plain" />
      <PostCardSkeleton aria-hidden={false} data-testid="post" />
      <WidgetPanelSkeleton aria-hidden={false} data-testid="widget" />
    </div>,
  );
  for (const id of ["plain", "post", "widget"]) {
    expect(harness.container?.querySelector(`[data-testid="${id}"]`)?.getAttribute("aria-hidden")).toBe("true");
  }
});
