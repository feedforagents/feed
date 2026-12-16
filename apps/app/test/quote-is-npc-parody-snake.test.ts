import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("reads a quoted post npc parody flag sent as is_npc_parody", () => {
  const data = decodePost({ id: "p-1", quotePost: { id: "q-1", is_npc_parody: true } });
  expect(data?.card.quotePost?.isNpcParody).toBe(true);
});
