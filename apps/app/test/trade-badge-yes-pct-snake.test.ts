import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("reads a trade badge yes percent sent as yes_pct", () => {
  const data = decodePost({ id: "p1", marketBadge: { ticker: "BTC", yes_pct: 75 } });
  const badge = data?.card.marketBadge as { oddsPct?: number } | undefined;
  expect(badge?.oddsPct).toBe(75);
});
