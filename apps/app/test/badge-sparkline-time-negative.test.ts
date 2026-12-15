import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("a badge sparkline point with a time below zero reads at its fallback time", () => {
  const post = decodePost({ id: "p1", marketBadge: { kind: "prediction", question: "q", sparkline: [{ time: -5, yesProbability: 0.5 }] } });
  expect(post?.card.marketBadge?.sparkline?.[0]?.time).toBeGreaterThan(0);
});
