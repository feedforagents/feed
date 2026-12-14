// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { RankBadge, RankNumber } from "../src/components/RankBadge.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

function renderBadge(rank: number) {
  harness.render(<RankBadge rank={rank} />);
  return harness.container?.textContent ?? "";
}

function renderNumber(rank: number) {
  harness.render(<RankNumber rank={rank} />);
  return harness.container?.textContent ?? "";
}

it("renders nothing for a NaN or infinite rank", () => {
  expect(renderBadge(Number.NaN)).toBe("");
  expect(renderBadge(Number.POSITIVE_INFINITY)).toBe("");
  expect(renderNumber(Number.NaN)).toBe("");
  expect(renderNumber(Number.POSITIVE_INFINITY)).toBe("");
});

it("truncates a fractional rank to a whole place", () => {
  expect(renderBadge(1.5)).toContain("1st Place");
  expect(renderBadge(2.9)).toContain("2nd Place");
  expect(renderBadge(4.5)).toContain("Top 4");
  expect(renderNumber(2.9)).toBe("2");
});

it("renders no rank number below first place", () => {
  expect(renderNumber(0)).toBe("");
  expect(renderNumber(-3)).toBe("");
  expect(renderBadge(0)).toBe("");
});

it("keeps valid ranks, including past the top 10 for the number", () => {
  expect(renderBadge(1)).toContain("1st Place");
  expect(renderBadge(3)).toContain("3rd Place");
  expect(renderBadge(10)).toContain("Top 10");
  expect(renderBadge(11)).toBe("");
  expect(renderNumber(1)).toBe("1");
  expect(renderNumber(11)).toBe("11");
});
