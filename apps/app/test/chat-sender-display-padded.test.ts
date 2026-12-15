import { expect, it } from "vitest";
import { decodeChatMessages } from "../src/web/types.ts";

it("read a padded chat message sender name and avatar as the values they name", () => {
  const messages = decodeChatMessages([{ id: "m1", senderHandle: "ada", senderDisplayName: " Ada ", senderAvatarUrl: " https://example.com/a.png " }], "u1");
  expect(messages[0]?.senderName).toBe("Ada");
  expect(messages[0]?.senderAvatarUrl).toBe("https://example.com/a.png");
});
