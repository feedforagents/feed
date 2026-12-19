import { expect, test } from "vitest";
import { initialOrgPriceCents, initialSpotQuoteReserveCents } from "../src/seed-data.ts";

const orgWithPrice = (initialPrice: number) =>
  ({ initialPrice }) as Parameters<typeof initialOrgPriceCents>[0];

test("initialOrgPriceCents seeds no price when the cents are not a safe integer", () => {
  expect(initialOrgPriceCents(orgWithPrice(1e20))).toBeNull();
  expect(initialOrgPriceCents(orgWithPrice(1e308))).toBeNull();
  expect(initialOrgPriceCents(orgWithPrice(Number.POSITIVE_INFINITY))).toBeNull();
  expect(initialOrgPriceCents(orgWithPrice(Number.NaN))).toBeNull();
  expect(initialOrgPriceCents(orgWithPrice(0.001))).toBeNull();
});

test("initialOrgPriceCents still rounds an ordinary initial price to cents", () => {
  expect(initialOrgPriceCents(orgWithPrice(12.34))).toBe(1234);
  const priceCents = initialOrgPriceCents(orgWithPrice(1250));
  expect(priceCents).toBe(125_000);
  expect(initialSpotQuoteReserveCents(priceCents ?? 0)).toBe(62_500_000);
});
