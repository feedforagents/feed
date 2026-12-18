import { expect, it } from "vitest";
import { decodeClosedPositions, decodePositions } from "../src/web/types.ts";

it("reads open perp margin sent as marginInCents", () => {
  const data = decodePositions({ perpPositions: [{ id: "p1", ticker: "BTC", marginInCents: 5000, unrealizedPnlCents: 1000 }] });
  expect(data[0]?.marginCents).toBe(5000);
  expect(data[0]?.pnlPct).toBe(20);
});

it("reads closed perp margin sent as margin_in_cents", () => {
  const data = decodeClosedPositions({ perpPositions: [{ id: "p1", ticker: "BTC", realizedPnlCents: 1000, margin_in_cents: 4000 }] });
  expect(data[0]?.realizedPnlPct).toBe(25);
});
