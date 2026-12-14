import { expect, it } from "vitest";
import { decodeChatMessages } from "../src/web/types.ts";

it("a chat message sent twice reads once in the thread", () => {
  const messages = decodeChatMessages(
    [
      { id: "m1", senderId: "u1", content: "first" },
      { id: "m1", senderId: "u1", content: "second" },
      { id: "m2", senderId: "u2", content: "other" },
    ],
    "u1",
  );
  expect(messages.map((m) => m.id)).toEqual(["m1", "m2"]);
  expect(messages[0]?.content).toBe("first");
});
