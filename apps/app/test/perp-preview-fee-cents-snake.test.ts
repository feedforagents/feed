import { expect, it } from "vitest";
import { decodePerpPreview } from "../src/web/types.ts";

it("reads a perp preview fee sent as fee_cents", () => {
  const data = decodePerpPreview({ ticker: "BTC", fee_cents: 25 });
  expect(data?.feeCents).toBe(25);
});
