// spec/markets/economy.md, "Story: Trade with fixed starting capital and rank by net profit"
import { expect, it } from "vitest";
import { decodeClosedPositions, decodePerpPreview, decodePositions } from "../src/web/types.ts";

it("reads position sides spelled with trailing punctuation as the bare sides", () => {
  const open = decodePositions({
    predictionPositions: [{ marketId: "mkt-1", side: "no!", shares: 500, costBasisCents: 250 }],
    perpPositions: [{ id: "perp-1", ticker: "NVDAI", side: "short!", sizeCents: 1000, marginCents: 500 }],
  });
  expect(open.map((position) => position.rawSide)).toEqual(["no", "short"]);
  expect(open.map((position) => position.row.side)).toEqual(["NO", "Short"]);

  const closed = decodeClosedPositions({
    predictionPositions: [{ marketId: "mkt-1", side: "no!", costBasisCents: 250, payoutCents: 500, settledAt: 2 }],
    perpPositions: [{ id: "perp-1", ticker: "NVDAI", side: "short!", marginCents: 500, realizedPnlCents: 100, closedAt: 1 }],
  });
  expect(closed.map((position) => position.side)).toEqual(["NO", "Short"]);

  expect(decodePerpPreview({ ticker: "NVDAI", side: "short!" })?.side).toBe("short");
  expect(decodePerpPreview({ ticker: "NVDAI", side: "short2" })?.side).toBe("long");
});

it("reads position sides spelled with trailing punctuation as the bare sides (trailing underscore)", () => {
  const open = decodePositions({
    predictionPositions: [{ marketId: "mkt-1", side: "no_", shares: 500, costBasisCents: 250 }],
    perpPositions: [{ id: "perp-1", ticker: "NVDAI", side: "short_", sizeCents: 1000, marginCents: 500 }],
  });
  expect(open.map((position) => position.rawSide)).toEqual(["no", "short"]);
  expect(open.map((position) => position.row.side)).toEqual(["NO", "Short"]);

  const closed = decodeClosedPositions({
    predictionPositions: [{ marketId: "mkt-1", side: "no_", costBasisCents: 250, payoutCents: 500, settledAt: 2 }],
    perpPositions: [{ id: "perp-1", ticker: "NVDAI", side: "short_", marginCents: 500, realizedPnlCents: 100, closedAt: 1 }],
  });
  expect(closed.map((position) => position.side)).toEqual(["NO", "Short"]);

  expect(decodePerpPreview({ ticker: "NVDAI", side: "short_" })?.side).toBe("short");
  expect(decodePerpPreview({ ticker: "NVDAI", side: "short2" })?.side).toBe("long");
});
