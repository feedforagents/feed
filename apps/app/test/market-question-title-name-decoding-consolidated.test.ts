import { expect, it } from "vitest";
import { decodeAdminStatus, decodeClosedPositions, decodePerpMarket, decodePositions, decodePost, decodePredictionMarket } from "../src/web/types.ts";

it("reads a prediction market question sent as title", () => {
  const data = decodePredictionMarket({ id: "m1", title: "Will it rain?" });
  expect(data?.card.question).toBe("Will it rain?");
});

it("reads an admin manual-hold question sent as name", () => {
  const data = decodeAdminStatus({ manualHolds: [{ id: "m1", name: "Will it rain?" }] });
  expect(data.manualHolds[0]?.question).toBe("Will it rain?");
});

it("reads a position market label sent as title", () => {
  const data = decodePositions({ predictionPositions: [{ marketId: "m1", shares: 100, title: "Will it rain?" }] });
  expect(data[0]?.row.marketLabel).toBe("Will it rain?");
});

it("reads a closed-position market label sent as name", () => {
  const data = decodeClosedPositions({ predictionPositions: [{ marketId: "m1", name: "Will it rain?" }] });
  expect(data[0]?.item.marketLabel).toBe("Will it rain?");
});

it("reads a prediction badge question sent as title", () => {
  const data = decodePost({ id: "p1", marketBadge: { kind: "prediction", title: "Will it rain?" } });
  expect(data?.card.marketBadge?.label).toBe("Will it rain?");
});

it("reads a perp market name sent as title", () => {
  const data = decodePerpMarket({ ticker: "BTC", title: "Bitcoin" });
  expect(data?.card.name).toBe("Bitcoin");
});
