import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("reads a post npc flag sent as is_npc", () => {
  const data = decodePost({ id: "p1", is_npc: true });
  expect(data?.card.isNpcParody).toBe(true);
});
