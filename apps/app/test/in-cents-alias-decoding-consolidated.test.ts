import { expect, it } from "vitest";
import { decodeClosedPositions, decodeMarketTrades, decodePositions, decodePredictionMarket } from "../src/web/types.ts";

it("reads prediction market liquidity sent as liquidityInCents", () => {
  const data = decodePredictionMarket({ id: "m1", liquidityInCents: 12300 });
  expect(data?.liquidityCents).toBe(12300);
});

it("reads trade notional sent as notional_in_cents", () => {
  const data = decodeMarketTrades([{ id: "t1", notional_in_cents: 4500 }]);
  expect(data[0]?.amountPts).toBe(45);
});

it("reads open perp size sent as sizeInCents", () => {
  const data = decodePositions({ perpPositions: [{ id: "p1", ticker: "BTC", sizeInCents: 8000 }] });
  expect(data[0]?.sizeCents).toBe(8000);
});

it("reads closed perp realized PnL sent as realized_pnl_in_cents", () => {
  const data = decodeClosedPositions({ perpPositions: [{ id: "p1", ticker: "BTC", marginCents: 4000, realized_pnl_in_cents: 1000 }] });
  expect(data[0]?.realizedPnlPts).toBe(10);
  expect(data[0]?.realizedPnlPct).toBe(25);
});
