import { expect, it } from "vitest";
import { decodeChatMessages } from "../src/web/types.ts";

it("a chat reaction sent twice reads as one reaction with its whole count", () => {
  const messages = decodeChatMessages(
    [
      {
        id: "msg-1",
        senderId: "user-1",
        content: "hello",
        reactions: [
          { emoji: "\u{1F525}", count: 1.9 },
          { emoji: "\u{1F525}", count: 2, reactedByViewer: true },
          { emoji: "\u{2764}\u{FE0F}", count: -1 },
        ],
      },
    ],
    "viewer-1",
  );
  expect(messages[0]?.reactions).toEqual([{ emoji: "\u{1F525}", count: 3, reacted: true }]);
});
