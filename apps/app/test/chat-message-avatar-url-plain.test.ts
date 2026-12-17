import { expect, it } from "vitest";
import { decodeChatMessages } from "../src/web/types.ts";

it("reads a chat message sender avatar sent as avatar_url", () => {
  const data = decodeChatMessages([{ id: "m1", avatar_url: "https://example.com/a.png" }], "viewer");
  expect(data[0]?.senderAvatarUrl).toBe("https://example.com/a.png");
});
