// spec/markets/prediction.md, "Story: Open and trade a prediction market"
import { expect, it } from "vitest";
import { decodeAdminStatus, decodePredictionMarket } from "../src/web/types.ts";

it("reads market and hold timeframes with trailing punctuation as the bare values", () => {
  expect(decodePredictionMarket({ id: "m1", timeframe: "1d!" })?.card.timeframe).toBe("1d");
  expect(decodePredictionMarket({ id: "m1", timeframe: "1d_" })?.card.timeframe).toBe("1d");
  expect(decodePredictionMarket({ id: "m1", timeframe: " 1d!" })?.card.timeframe).toBe("1d");
  expect(decodePredictionMarket({ id: "m1", timeframe: "!!!" })?.card.timeframe).toBe("1d");
  const admin = decodeAdminStatus({ manualHolds: [{ id: "h1", question: "Rain?", timeframe: "1h!" }] });
  expect(admin.manualHolds[0]?.timeframe).toBe("1h");
  const adminUnderscore = decodeAdminStatus({ manualHolds: [{ id: "h1", question: "Rain?", timeframe: "1h_" }] });
  expect(adminUnderscore.manualHolds[0]?.timeframe).toBe("1h");
});
