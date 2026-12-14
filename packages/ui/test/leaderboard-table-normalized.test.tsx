// @vitest-environment happy-dom
import { expect, it, vi } from "vitest";
import { LeaderboardTable, type LeaderboardEntry } from "../src/components/LeaderboardTable.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();
const row = (over: Partial<LeaderboardEntry> = {}): LeaderboardEntry => ({
  rank: 1,
  accountId: "a1",
  displayName: "Ada",
  handle: "ada",
  netProfitPts: 120,
  winRatePct: 62.5,
  volumePts: 1000,
  ...over,
});
const text = () => document.body.textContent ?? "";

it("renders a non-finite win rate as absent and clamps finite values to 0..100", () => {
  harness.render(<LeaderboardTable rows={[row({ winRatePct: Number.NaN })]} />);
  expect(text()).not.toContain("NaN");
  harness.render(<LeaderboardTable rows={[row({ winRatePct: 140 })]} />);
  expect(text()).toContain("100%");
  harness.render(<LeaderboardTable rows={[row()]} />);
  expect(text()).toContain("62.5%");
});

it("does not add a Trades column for a non-finite trade count and floors a fractional one", () => {
  harness.render(<LeaderboardTable rows={[row({ tradeCount: Number.POSITIVE_INFINITY })]} />);
  expect(text()).not.toContain("Trades");
  expect(text()).not.toContain("Infinity");
  harness.render(<LeaderboardTable rows={[row({ tradeCount: 7.9 })]} />);
  expect(text()).toContain("Trades");
  expect(text()).toContain("7");
});

it("normalizes page, totalPages, and totalCount instead of rendering NaN or Infinity pagination", () => {
  const onPageChange = vi.fn();
  harness.render(
    <LeaderboardTable
      rows={[row()]}
      page={Number.NaN}
      totalPages={2.9}
      totalCount={Number.NaN}
      onPageChange={onPageChange}
      onScopeChange={() => {}}
    />,
  );
  expect(text()).toContain("Page 1 of 2");
  expect(text()).not.toContain("NaN");
  expect(text()).not.toContain("players");

  harness.render(
    <LeaderboardTable rows={[row()]} page={99} totalPages={3} totalCount={1.9} onPageChange={onPageChange} onScopeChange={() => {}} />,
  );
  expect(text()).toContain("Page 3 of 3");
  expect(text()).toContain("1 player");

  harness.render(
    <LeaderboardTable rows={[row()]} page={1} totalPages={Number.POSITIVE_INFINITY} onPageChange={onPageChange} />,
  );
  expect(text()).not.toContain("Infinity");
  expect(text()).not.toContain("Page 1 of");
});
