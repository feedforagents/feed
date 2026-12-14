import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("badge sparkline points come back in seconds, in time order, once each", () => {
  const post = decodePost({
    id: "post-1",
    marketBadge: {
      kind: "prediction",
      question: "Will it rain?",
      sparkline: [
        { time: 1_700_000_000_000, yesProbability: 0.4 },
        { time: 1_700_000_060, yesProbability: 0.5 },
        { time: 1_700_000_060, yesProbability: 0.6 },
        { time: 1_699_999_940, yesProbability: 0.3 },
      ],
    },
  });
  const badge = post?.card.marketBadge;
  if (!badge || badge.kind !== "prediction") throw new Error("expected a prediction badge");
  expect(badge.sparkline).toEqual([
    { time: 1_699_999_940, yesProbability: 0.3 },
    { time: 1_700_000_000, yesProbability: 0.4 },
    { time: 1_700_000_060, yesProbability: 0.6 },
  ]);
});
