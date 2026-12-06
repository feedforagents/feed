import { expect, test } from "vitest";
import { initialSpotQuoteReserveCents } from "../src/seed-data.ts";

test("initialSpotQuoteReserveCents falls back to the minimum reserve for a non-finite price", () => {
  expect(initialSpotQuoteReserveCents(Number.NaN)).toBe(1);
  expect(initialSpotQuoteReserveCents(Number.POSITIVE_INFINITY)).toBe(1);
  expect(initialSpotQuoteReserveCents(Number.NEGATIVE_INFINITY)).toBe(1);
});

test("initialSpotQuoteReserveCents still prices an ordinary price and floors at 1", () => {
  expect(initialSpotQuoteReserveCents(10_000)).toBe(5_000_000);
  expect(initialSpotQuoteReserveCents(0)).toBe(1);
});
