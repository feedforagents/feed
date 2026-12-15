import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("a badge change or odds percent that is not finite is not read as a percent", () => {
  const perp = decodePost({ id: "p1", marketBadge: { kind: "perp", ticker: "ABC", markPriceCents: 100, changePct: Number.NaN } });
  expect(perp?.card.marketBadge?.changePct).toBeUndefined();
  const fallback = decodePost({ id: "p2", marketBadge: { ticker: "ABC", oddsPct: Number.POSITIVE_INFINITY, changePct: 1.5 } });
  expect(fallback?.card.marketBadge?.oddsPct).toBeUndefined();
  expect(fallback?.card.marketBadge?.changePct).toBe(1.5);
});
