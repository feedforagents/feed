import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("reads a prediction badge yes price sent as yes_price_bps", () => {
  const data = decodePost({ id: "p1", marketBadge: { kind: "prediction", yes_price_bps: 7500 } });
  const badge = data?.card.marketBadge as { oddsPct?: number } | undefined;
  expect(badge?.oddsPct).toBe(75);
});
