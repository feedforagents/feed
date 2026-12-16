import { expect, it } from "vitest";
import { decodeChatMessages } from "../src/web/types.ts";

it("reads a chat reaction viewer flag sent as reacted_by_viewer", () => {
  const data = decodeChatMessages([{ id: "m-1", sender_id: "u-1", sender_handle: "alpha", content: "hello", reactions: [{ emoji: "x", count: 2, reacted_by_viewer: true }] }], "me");
  expect(data[0]?.reactions[0]?.reacted).toBe(true));
});
