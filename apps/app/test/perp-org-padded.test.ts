import { expect, it } from "vitest";
import { decodePerpMarket } from "../src/web/types.ts";

it("read a padded perp organization id and image as the values they name", () => {
  const market = decodePerpMarket({ ticker: "BTC", organizationId: " org1 ", orgImageUrl: " https://example.com/o.png " });
  expect(market?.organizationId).toBe("org1");
  expect(market?.orgImageUrl).toBe("https://example.com/o.png");
});
