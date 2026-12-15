import { expect, it } from "vitest";
import { decodePerpMarket } from "../src/web/types.ts";

it("read a padded perp market name as the name it names", () => {
  const market = decodePerpMarket({ ticker: "ORG", name: " Org Perp " });
  expect(market?.card.name).toBe("Org Perp");
});
