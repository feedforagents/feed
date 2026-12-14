// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { RankBadge, RankNumber } from "../src/components/RankBadge.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("normalizes a miscased or padded RankBadge size", () => {
  harness.render(<RankBadge rank={1} size={" LG " as never} />);
  expect(harness.container?.querySelector("svg")?.getAttribute("class")).toContain("size-6");
});
it("falls back to md for an unknown RankNumber size", () => {
  harness.render(<RankNumber rank={2} size={"bogus" as never} />);
  expect(harness.container?.querySelector("span")?.getAttribute("class")).toContain("size-8");
});
