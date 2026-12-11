// spec/engine/npcLoop.md, "Story: Drive NPC spot markets, social posts, and alpha-group invites within D-25 bounds"
import { expect, test } from "vitest";
import { buildInitialPriceHistoryRows } from "../src/seed-data.ts";

const orgWithPrice = (priceCents: number) =>
  ({ org: {}, ticker: "TEST", priceCents }) as Parameters<typeof buildInitialPriceHistoryRows>[1][number];

test("buildInitialPriceHistoryRows seeds finite prices for a non-finite org price", () => {
  for (const price of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
    const rows = buildInitialPriceHistoryRows([], [orgWithPrice(price)], 1_000_000);
    expect(rows).toHaveLength(8);
    for (const row of rows) {
      expect(row[3]).toBe(1);
      expect(row[5]).toBe(1);
    }
  }
});

test("buildInitialPriceHistoryRows still seeds the real price for an ordinary org price", () => {
  const rows = buildInitialPriceHistoryRows([], [orgWithPrice(10_000)], 1_000_000);
  expect(rows).toHaveLength(8);
  expect(rows[7]?.[3]).toBe(10_000);
  expect(rows[7]?.[5]).toBe(10_000);
});
