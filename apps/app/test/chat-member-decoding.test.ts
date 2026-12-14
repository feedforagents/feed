// spec/social/messaging.md, "Story: Direct messages, chat messages, and reactions"
import { expect, it } from "vitest";
import { decodeChats } from "../src/web/types.ts";

it("reads a chat member handle and name with trailing punctuation as the bare values", () => {
  const chat = (handle: string, displayName: string) =>
    decodeChats([{ id: "chat-1", kind: "direct", members: [{ memberId: "user-2", handle, displayName }] }], "alice")[0];
  for (const suffix of ["!", "."]) {
    expect(chat(`bob${suffix}`, `Bob Trader${suffix}`)?.peerHandle).toBe("bob");
    expect(chat(`bob${suffix}`, `Bob Trader${suffix}`)?.members[0]?.displayName).toBe("Bob Trader");
  }
  expect(chat("@bob", "Bob (CEO)")?.peerHandle).toBe("bob");
  expect(chat("@bob", "Bob (CEO)")?.members[0]?.displayName).toBe("Bob (CEO)");
  expect(chat(" bob! ", " café! ")?.subtitle).toBe("@bob");
  expect(chat("bob_", "cafe\u0301!")?.members[0]?.handle).toBe("bob_");
  expect(chat("bob2", "Bob2")?.members[0]?.displayName).toBe("Bob2");
  expect(chat("bob", "!!!")?.members[0]?.displayName).toBe("bob");
});
