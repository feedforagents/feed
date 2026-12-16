import { expect, it } from "vitest";
import { decodeChatMessages } from "../src/web/types.ts";

it("reads a chat message npc flag sent as is_npc", () => {
  const data = decodeChatMessages([{ id: "m-1", sender_id: "u-1", sender_handle: "alpha", content: "hello", is_npc: true }], "me");
  expect(data[0]?.isNpc).toBe(true));
});
