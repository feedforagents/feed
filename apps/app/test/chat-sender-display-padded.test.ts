import { expect, it } from "vitest";
import { decodeChatMessages } from "../src/web/types.ts";

it("read a padded chat sender name and avatar as the values they name", () => {
  const msgs = decodeChatMessages([{ id: "m1", senderHandle: "ada", senderName: " Ada ", senderAvatarUrl: " https://example.com/a.png " }], "u1");
  expect(msgs[0]?.senderName).toBe("Ada");
  expect(msgs[0]?.senderAvatarUrl).toBe("https://example.com/a.png");
});
