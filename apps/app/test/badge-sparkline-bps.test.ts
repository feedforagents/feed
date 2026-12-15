import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("a badge sparkline point reads from the yes price in bps it names", () => {
  const post = decodePost({ id: "p1", marketBadge: { kind: "prediction", question: "q", sparkline: [{ time: 1, yesProbability: 0.9, yesPriceBps: 1000 }] } });
  const badge = post?.card.marketBadge as { sparkline?: Array<{ yesProbability: number }> } | undefined;
  expect(badge?.sparkline?.[0]?.yesProbability).toBe(0.1);
});
