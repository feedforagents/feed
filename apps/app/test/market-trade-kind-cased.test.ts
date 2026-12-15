import { expect, it } from "vitest";
import { decodeMarketTrades } from "../src/web/types.ts";

it("read a market trade market kind with any casing or padding", () => {
  const trades = decodeMarketTrades([{ id: "t1", marketKind: " Prediction ", side: "yes", priceCents: 42, sharesOrSize: 300 }]);
  expect(trades[0]?.priceLabel).toBe("42%");
  expect(trades[0]?.shares).toBe(3);
});
