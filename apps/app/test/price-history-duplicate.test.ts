import { expect, it } from "vitest";
import { decodeMarketPriceHistory } from "../src/web/types.ts";

it("market price history points come back once per recorded time", () => {
  const points = decodeMarketPriceHistory([
    { recordedAt: 3000, priceCents: 40 },
    { recordedAt: 1000, priceCents: 30 },
    { recordedAt: 3000, priceCents: 45 },
  ]);
  expect(points.map((pt) => [pt.recordedAt, pt.priceCents])).toEqual([
    [1000, 30],
    [3000, 45],
  ]);
});
