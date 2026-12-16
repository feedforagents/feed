import { expect, it } from "vitest";
import { decodePerpMarket } from "../src/web/types.ts";

it("reads a perp price history sent as price_history", () => {
  const data = decodePerpMarket({ ticker: "BTC", price_history: [{ label: "a", value: 12 }] });
  expect(data?.history).toEqual([{ label: "a", value: 12 }]);
});
