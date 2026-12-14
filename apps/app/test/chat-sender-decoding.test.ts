// spec/social/messaging.md, "Story: Direct messages, chat messages, and reactions"
import { expect, it } from "vitest";
import { decodeChatMessages } from "../src/web/types.ts";

it("reads a chat message sender handle and name with trailing punctuation as the bare values", () => {
  const message = (senderHandle: string, senderDisplayName: string) =>
    decodeChatMessages([{ id: "msg-1", senderId: "user-2", senderHandle, senderDisplayName }], "alice")[0];
  for (const suffix of ["!", "."]) {
    expect(message(`bob${suffix}`, `Bob Trader${suffix}`)?.senderHandle).toBe("bob");
    expect(message(`bob${suffix}`, `Bob Trader${suffix}`)?.senderName).toBe("Bob Trader");
  }
  expect(message("@bob", "Bob (CEO)")?.senderHandle).toBe("bob");
  expect(message("@bob", "Bob (CEO)")?.senderName).toBe("Bob (CEO)");
  expect(message(" bob! ", " café! ")?.senderName).toBe("café");
  expect(message("bob_", "cafe\u0301!")?.senderHandle).toBe("bob_");
  expect(message("bob2", "Bob2")?.senderName).toBe("Bob2");
  expect(message("bob", "!!!")?.senderName).toBe("bob");
  expect(message("!!!", "Bob")?.senderHandle).toBe("user-2");
});
