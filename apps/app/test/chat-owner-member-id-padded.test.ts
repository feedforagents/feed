import { expect, it } from "vitest";
import { decodeChats } from "../src/web/types.ts";

it("read padded chat owner and member ids as the bare ids", () => {
  const chats = decodeChats(
    [{
      id: "c1",
      kind: "direct",
      createdBy: " acct1 ",
      members: [
        { memberId: " acct1 ", handle: "me" },
        { memberId: "acct2", handle: "peer" },
      ],
    }],
    "acct1",
  );
  expect(chats[0]?.isOwner).toBe(true);
  expect(chats[0]?.peerHandle).toBe("peer");
});
