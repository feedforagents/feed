import { expect, it } from "vitest";
import { decodeMarketPriceHistory, decodePost, decodePredictionMarket } from "../src/web/types.ts";

it("reads badge volume sent as volumeInCents", () => {
  const data = decodePost({ id: "p1", marketBadge: { kind: "prediction", question: "Q?", volumeInCents: 12345 } });
  expect(data?.card.marketBadge?.volumePts).toBe(123.45);
});

it("reads prediction market volume sent as volume_in_cents", () => {
  const data = decodePredictionMarket({ id: "m1", volume_in_cents: 12345 });
  expect(data?.volumeCents).toBe(12345);
});

it("reads price history volume sent as volumeInCents", () => {
  const data = decodeMarketPriceHistory([{ recordedAt: 1000, volumeInCents: 12345 }]);
  expect(data[0]?.volumeCents).toBe(12345);
});
