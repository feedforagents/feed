import { expect, it } from "vitest";
import { decodePostThread } from "../src/web/types.ts";

it("a reply or ancestor sent twice reads once in its thread", () => {
  const thread = decodePostThread({
    post: { id: "p1", content: "post" },
    ancestors: [{ id: "a1", content: "first" }, { id: "a1", content: "again" }],
    replies: [
      { id: "r1", content: "first" },
      { id: "r1", content: "again" },
      { id: "r2", content: "other" },
    ],
  });
  expect(thread?.ancestors.map((p) => p.card.id)).toEqual(["a1"]);
  expect(thread?.replies.map((p) => p.card.id)).toEqual(["r1", "r2"]);
  expect(thread?.replies[0]?.card.content).toBe("first");
});
