import { expect, it } from "vitest";
import { decodePerpMarket } from "../src/web/types.ts";

it("read a padded perp history label as the label it names", () => {
  const market = decodePerpMarket({ ticker: "ORG", history: [{ label: " Mon ", value: 1 }] });
  expect(market?.history[0]?.label).toBe("Mon");
});
