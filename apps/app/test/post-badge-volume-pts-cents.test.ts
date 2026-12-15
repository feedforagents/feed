import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("a post market badge volume points read from the cents they name", () => {
  const post = decodePost({ id: "p1", marketBadge: { kind: "prediction", question: "q", volumeCents: 5000, volumePts: 0 } });
  expect((post?.card.marketBadge as { volumePts?: number } | undefined)?.volumePts).toBe(50);
});
