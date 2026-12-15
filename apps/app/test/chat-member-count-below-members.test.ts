import { expect, it } from "vitest";
import { decodeChats } from "../src/web/types.ts";

it("a chat member count below its listed members reads at the listed count", () => {
  const chats = decodeChats([{ id: "c1", memberCount: 1, members: [{ memberId: "u1", handle: "a" }, { memberId: "u2", handle: "b" }, { memberId: "u3", handle: "c" }] }], "u1");
  expect(chats[0]?.memberCount).toBe(3);
});
