import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("reads a badge sparkline yes price sent as yes_price_bps", () => {
  const data = decodePost({ id: "p1", marketBadge: { kind: "prediction", sparkline: [{ time: 1700000000000, yes_price_bps: 7500 }] } });
  const badge = data?.card.marketBadge as { sparkline?: ReadonlyArray<{ yesProbability: number }> } | undefined;
  expect(badge?.sparkline?.[0]?.yesProbability).toBe(0.75);
});
