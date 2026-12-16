import { expect, it } from "vitest";
import { decodePositions } from "../src/web/types.ts";

it("reads a perp position unrealized pnl sent as unrealized_pnl_cents", () => {
  const data = decodePositions({ perpPositions: [{ id: "p1", ticker: "BTC", unrealized_pnl_cents: 1234 }] });
  expect(data[0]?.unrealizedPnlCents).toBe(1234);
});
