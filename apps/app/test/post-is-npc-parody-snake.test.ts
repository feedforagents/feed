import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("reads a post npc parody flag sent as is_npc_parody", () => {
  const data = decodePost({ id: "p-1", is_npc_parody: true });
  expect(data?.card.isNpcParody).toBe(true);
});
