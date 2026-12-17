import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("reads a quoted post npc flag sent as is_npc", () => {
  const data = decodePost({ id: "p1", quotePost: { id: "q1", is_npc: true } });
  expect(data?.card.quotePost?.isNpcParody).toBe(true);
});
