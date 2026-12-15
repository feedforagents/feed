import { expect, it } from "vitest";
import { decodeClosedPositions } from "../src/web/types.ts";

it("a closed perp loss beyond its margin reads at the margin lost", () => {
  const closed = decodeClosedPositions({ perpPositions: [{ id: "p1", ticker: "X", marginCents: 100, realizedPnlCents: -500 }] });
  expect(closed[0]?.realizedPnlPts).toBe(-1);
});
