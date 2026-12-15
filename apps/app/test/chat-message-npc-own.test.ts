import { expect, it } from "vitest";
import { decodeChatMessages } from "../src/web/types.ts";

it("an npc chat message does not read as your own message", () => {
  const data = decodeChatMessages([{ id: "m1", senderId: "u1", senderKind: "npc", content: "x" }], "u1");
  expect(data[0]?.isNpc).toBe(true);
  expect(data[0]?.isOwn).toBe(false);
});
