import { expect, it } from "vitest";
import { decodeChats } from "../src/web/types.ts";

it("a chat with two owners reads with one owner", () => {
  const chats = decodeChats([{ id: "c1", kind: "group", members: [{ memberId: "u1", handle: "a", role: "owner" }, { memberId: "u2", handle: "b", role: "owner" }] }], "u1");
  expect(chats[0]?.members.map((m) => m.role)).toEqual(["owner", "admin"]);
});
