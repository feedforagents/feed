// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { RankBadge, RankNumber } from "../src/components/RankBadge.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("renders no RankBadge or RankNumber for a rank that is not a positive integer", () => {
  harness.render(<RankBadge rank={Number.NaN} />);
  expect(harness.container?.querySelector("span")).toBeNull();
  harness.render(<RankBadge rank={1.5} />);
  expect(harness.container?.querySelector("span")).toBeNull();
  harness.render(<RankNumber rank={Number.POSITIVE_INFINITY} />);
  expect(harness.container?.querySelector("span")).toBeNull();
});
it("normalizes RankBadge size, falls back to md, and keeps valid ranks", () => {
  harness.render(<RankBadge rank={2} size={" LG " as never} />);
  expect(harness.container?.textContent).toContain("2nd Place");
  expect(harness.container?.querySelector("svg")?.getAttribute("class")).toContain("size-6");
  harness.render(<RankNumber rank={12} size={"xl" as never} />);
  expect(harness.container?.textContent).toContain("12");
  expect(harness.container?.querySelector("span")?.getAttribute("class")).toContain("size-8");
});
