// @vitest-environment happy-dom
import { expect, it } from "vitest";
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

it("falls back to the handle for a blank display name and treats a blank avatar URL as absent", () => {
  harness.render(<LeaderboardTable rows={[row({ displayName: "  ", handle: " @ada ", avatarUrl: "  " })]} />);
  expect(text()).toContain("ada");
  expect(text()).toContain("@ada");
  expect(text()).not.toContain("@@");
  const img = document.querySelector("img");
  expect(img?.getAttribute("src") ?? "").toContain("/assets/user-pfps/");
});

it("renders no bare @ for a blank handle and names a fully blank identity", () => {
  harness.render(<LeaderboardTable rows={[row({ displayName: "", handle: " @ " })]} />);
  expect(text()).toContain("Unknown trader");
  expect(text()).not.toContain("@");
});

it("trims a padded display name, handle, and avatar URL without changing normal values", () => {
  harness.render(
    <LeaderboardTable rows={[row({ displayName: " Ada ", handle: "@@ada", avatarUrl: " https://example.test/a.png " })]} />,
  );
  expect(text()).toContain("Ada");
  expect(text()).toContain("@ada");
  expect(text()).not.toContain("@@ada");
  expect(document.querySelector("img")?.getAttribute("src")).toBe("https://example.test/a.png");
});
