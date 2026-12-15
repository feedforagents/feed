import { expect, it } from "vitest";
import { decodeMarketPriceHistory } from "../src/web/types.ts";

it("read a padded price history point id as the bare id", () => {
  const points = decodeMarketPriceHistory([{ id: " pt1 ", recordedAt: 1000, priceCents: 50 }]);
  expect(points[0]?.id).toBe("pt1");
});
