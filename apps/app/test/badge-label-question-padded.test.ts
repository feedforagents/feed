import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("read a padded market badge question and label as the text they name", () => {
  const post = decodePost({ id: "p1", authorHandle: "ada", marketBadge: { kind: "prediction", question: " Will it? " } });
  expect(post?.card.marketBadge?.label).toBe("Will it?");
});
