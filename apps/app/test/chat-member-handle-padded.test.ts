import { expect, it } from "vitest";
import { decodeChats } from "../src/web/types.ts";

it("read a padded chat member handle as the bare handle", () => {
  const chats = decodeChats(
    [{ id: "c1", kind: "direct", members: [{ memberId: "acct2", handle: " peer " }] }],
    "acct1",
  );
  expect(chats[0]?.members[0]?.handle).toBe("peer");
  expect(chats[0]?.peerHandle).toBe("peer");
});
