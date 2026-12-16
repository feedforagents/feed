import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("a quoted post by a user author does not read as npc parody", () => {
  const data = decodePost({ id: "p1", quotePost: { id: "q1", authorKind: "user", isParody: true } });
  expect(data?.card.quotePost?.isNpcParody).toBe(false);
});
