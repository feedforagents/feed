import { expect, it } from "vitest";
import { decodeChats } from "../src/web/types.ts";

it("a chat member sent twice reads once in the member list", () => {
  const chats = decodeChats(
    [
      {
        id: "c1",
        kind: "user_group",
        members: [
          { memberId: "m1", handle: "ada", role: "owner" },
          { memberId: "m1", handle: "ada", role: "owner" },
          { memberId: "m2", handle: "bob", role: "member" },
        ],
      },
    ],
    "m2",
  );
  expect(chats[0]?.members.map((m) => m.memberId)).toEqual(["m1", "m2"]);
});
