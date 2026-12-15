import { expect, it } from "vitest";
import { decodeChats } from "../src/web/types.ts";

it("read a padded chat member display name and avatar as the values they name", () => {
  const chats = decodeChats([{ id: "c1", members: [{ memberId: "u2", handle: "ada", displayName: " Ada ", avatarUrl: " https://example.com/a.png " }] }], "u1");
  expect(chats[0]?.members[0]?.displayName).toBe("Ada");
  expect(chats[0]?.members[0]?.avatarUrl).toBe("https://example.com/a.png");
});
