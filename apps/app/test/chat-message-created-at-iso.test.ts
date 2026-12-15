import { expect, it } from "vitest";
import { decodeChatMessages } from "../src/web/types.ts";

it("read a chat message created-at sent as an ISO timestamp", () => {
  const messages = decodeChatMessages([{ id: "m1", senderId: "u1", content: "hi", createdAt: "2023-11-14T22:13:20.000Z", timestamp: "2023-11-14T22:13:20.000Z" }], "u2");
  expect(messages[0]?.timestamp).toMatch(/^2023-11-1[45]$/u);
});
