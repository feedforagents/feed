import { expect, it } from "vitest";
import { decodeMarketTrades, decodePost } from "../src/web/types.ts";

it("reads reply count sent as replies_count", () => {
  const data = decodePost({ id: "p1", replies_count: 3 });
  expect(data?.card.replyCount).toBe(3);
});

it("reads badge volume sent as volume_points", () => {
  const data = decodePost({ id: "p1", marketBadge: { kind: "prediction", volume_points: 250 } });
  expect(data?.card.marketBadge).toMatchObject({ volumePts: 250 });
});

it("reads trade size sent as sizeOrShares", () => {
  const data = decodeMarketTrades([{ marketKind: "prediction", sizeOrShares: 500 }]);
  expect(data[0]?.shares).toBe(5);
});
