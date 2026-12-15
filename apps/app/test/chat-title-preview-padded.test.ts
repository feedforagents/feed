import { expect, it } from "vitest";
import { decodeChats } from "../src/web/types.ts";

it("read a padded chat title and last-message preview as the text they name", () => {
  const chats = decodeChats([{ id: "c1", kind: "user_group", title: " Alpha ", lastMessagePreview: " hello ", members: [] }], "u1");
  expect(chats[0]?.title).toBe("Alpha");
  expect(chats[0]?.lastMessagePreview).toBe("hello");
});
