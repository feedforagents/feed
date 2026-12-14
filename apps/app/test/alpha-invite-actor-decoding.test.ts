// spec/social/messaging.md, "Story: Create groups, invite to alpha groups, respond to invites, and leave"
import { expect, it } from "vitest";
import { decodeAlphaInvites } from "../src/web/types.ts";

it("reads an alpha invite actor handle and name with trailing punctuation as the bare values", () => {
  const invite = (inviterHandle: string, inviterDisplayName: string) =>
    decodeAlphaInvites([{ id: "invite-1", status: "pending", inviterHandle, inviterDisplayName }])[0];
  for (const suffix of ["!", "."]) {
    expect(invite(`bob${suffix}`, `Bob Trader${suffix}`)?.actorHandle).toBe("bob");
    expect(invite(`bob${suffix}`, `Bob Trader${suffix}`)?.actorDisplayName).toBe("Bob Trader");
  }
  expect(invite(" bob! ", " café! ")?.actorDisplayName).toBe("café");
  expect(invite("bob_", "cafe\u0301!")?.actorHandle).toBe("bob_");
  expect(invite("bob2", "Bob2")?.actorDisplayName).toBe("Bob2");
  expect(invite("@bob", "Bob (CEO)")?.actorHandle).toBe("bob");
  expect(invite("@bob", "Bob (CEO)")?.actorDisplayName).toBe("Bob (CEO)");
  expect(invite("-bob!", "Bob")?.actorHandle).toBe("bob");
  expect(invite("!!!", "!!!")?.actorHandle).toBe("user");
  expect(invite("!!!", "!!!")?.actorDisplayName).toBe("Character");
});
