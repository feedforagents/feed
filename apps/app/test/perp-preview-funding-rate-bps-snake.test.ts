import { expect, it } from "vitest";
import { decodePerpPreview } from "../src/web/types.ts";

it("reads a perp preview funding rate sent as funding_rate_bps", () => {
  const data = decodePerpPreview({ ticker: "BTC", funding_rate_bps: 42 });
  expect(data?.fundingRateBps).toBe(42);
});
