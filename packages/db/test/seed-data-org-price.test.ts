import { expect, test } from "vitest";
import { initialOrgPriceCents } from "../src/seed-data.ts";

const orgWithPrice = (initialPrice: number) =>
  ({ initialPrice }) as Parameters<typeof initialOrgPriceCents>[0];

test("initialOrgPriceCents returns null for a non-finite or sub-cent initial price", () => {
  expect(initialOrgPriceCents(orgWithPrice(Number.NaN))).toBeNull();
  expect(initialOrgPriceCents(orgWithPrice(Number.POSITIVE_INFINITY))).toBeNull();
  expect(initialOrgPriceCents(orgWithPrice(0.001))).toBeNull();
  expect(initialOrgPriceCents(orgWithPrice(1e308))).toBeNull();
});

test("initialOrgPriceCents still rounds an ordinary initial price to cents", () => {
  expect(initialOrgPriceCents(orgWithPrice(12.34))).toBe(1234);
});
