import { expect, it } from "vitest";
import { decodePerpMarket } from "../src/web/types.ts";

it("a perp history label sent twice reads as one point", () => {
  const market = decodePerpMarket({ ticker: "X", history: [{ label: "1h", value: 1 }, { label: "1h", value: 2 }] });
  expect(market?.history).toHaveLength(1);
});
