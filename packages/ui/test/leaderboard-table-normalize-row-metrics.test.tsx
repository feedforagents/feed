// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { LeaderboardTable } from "../src/components/LeaderboardTable.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("reads non-finite LeaderboardTable row metrics as zero and omits a non-finite return", () => {
  harness.render(
    <LeaderboardTable
      rows={[
        {
          rank: 1,
          accountId: "a1",
          displayName: "Ada",
          handle: "ada",
          netProfitPts: Number.NaN,
          returnPct: Number.NaN,
          equityPts: Number.POSITIVE_INFINITY,
          winRatePct: 50,
          volumePts: Number.NaN,
        },
      ]}
      currentUserRow={{
        rank: 9,
        accountId: "me",
        displayName: "Me",
        handle: "me",
        netProfitPts: Number.POSITIVE_INFINITY,
        roiPct: Number.NaN,
        winRatePct: 50,
        volumePts: 10,
      }}
    />,
  );
  const text = harness.container?.textContent ?? "";
  expect(text).toContain("0 pts");
  expect(text).not.toContain("NaN");
  expect(text).not.toContain("Infinity");
});
