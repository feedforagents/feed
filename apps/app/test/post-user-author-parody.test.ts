import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("a post by a user author does not read as npc parody", () => {
  const data = decodePost({ id: "p1", authorKind: "user", isParody: true });
  expect(data?.card.isNpcParody).toBe(false);
});
