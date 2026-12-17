import { expect, it } from "vitest";
import { decodePerpPreview } from "../src/web/types.ts";

it("reads a perp preview size sent as size_cents", () => {
  const data = decodePerpPreview({ ticker: "BTC", size_cents: 23456 });
  expect(data?.sizeCents).toBe(23456);
});
