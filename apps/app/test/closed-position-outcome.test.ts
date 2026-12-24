// @vitest-environment happy-dom
// spec/markets/economy.md, "Story: Trade with fixed starting capital and rank by net profit"
import { expect, it } from "vitest";
import { decodeClosedPositions } from "../src/web/types.ts";

it("a cancelled prediction close keeps its cancelled outcome instead of reading as even", () => {
  const items = decodeClosedPositions({
    predictionPositions: [
      {
        marketId: "m1",
        question: "Will it rain?",
        side: "yes",
        costBasisCents: 500,
        payoutCents: 500,
        realizedPnlCents: 0,
        settledAt: 1_700_000_000_000,
        status: "cancelled",
        outcome: "cancelled",
      },
    ],
    perpPositions: [],
  });
  expect(items).toHaveLength(1);
  expect(items[0]?.outcome).toBe("cancelled");
  expect(items[0]?.realizedPnlPts).toBe(0);
});

it("a status-only cancelled close still decodes as cancelled, and unknown outcomes are dropped", () => {
  const items = decodeClosedPositions({
    predictionPositions: [
      { marketId: "m2", side: "no", costBasisCents: 100, payoutCents: 100, settledAt: 2, status: "cancelled" },
      { marketId: "m3", side: "yes", costBasisCents: 100, payoutCents: 200, settledAt: 1, status: "resolved", outcome: "refunded" },
    ],
    perpPositions: [
      { id: "p1", ticker: "BTC", side: "long", marginCents: 100, realizedPnlCents: -50, closedAt: 3, status: "closed", outcome: "lost" },
    ],
  });
  const byLabel = new Map(items.map((item) => [item.marketLabel, item.outcome]));
  expect(byLabel.get("m2")).toBe("cancelled");
  expect(byLabel.get("m3")).toBeUndefined();
  expect(byLabel.get("$BTC Perp")).toBe("lost");
});
