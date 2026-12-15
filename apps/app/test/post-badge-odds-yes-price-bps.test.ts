import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("a post badge odds read from the yes price they name", () => {
  const post = decodePost({ id: "p1", marketBadge: { kind: "prediction", question: "q", yesPct: 10, yesPriceBps: 5000 } });
  expect((post?.card.marketBadge as { oddsPct?: number } | undefined)?.oddsPct).toBe(50);
});
