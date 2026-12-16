import { expect, it } from "vitest";
import { decodeChatMessages } from "../src/web/types.ts";

it("a chat message from a user sender does not read as npc", () => {
  const data = decodeChatMessages([{ id: "m1", senderId: "u2", senderKind: "user", isNpc: true, content: "hi" }], "u1");
  expect(data[0]?.isNpc).toBe(false);
});
