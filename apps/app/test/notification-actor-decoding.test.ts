// spec/social/moderation.md, "Story: In-app notifications and Social-mode presentation filtering"
import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

it("reads a notification actor handle and name with trailing punctuation as the bare values", () => {
  const item = (actorHandle: string, actorName: string) =>
    decodeNotifications({ notifications: [{ id: "notif-1", kind: "follow", actorHandle, actorName }] }).items[0]?.item;
  for (const suffix of ["!", "."]) {
    expect(item(`bob${suffix}`, `Bob Trader${suffix}`)?.actorHandle).toBe("bob");
    expect(item(`bob${suffix}`, `Bob Trader${suffix}`)?.actorName).toBe("Bob Trader");
  }
  expect(item(" bob! ", " café! ")?.actorName).toBe("café");
  expect(item("bob_", "cafe\u0301!")?.actorHandle).toBe("bob_");
  expect(item("bob2", "Bob2")?.actorName).toBe("Bob2");
  expect(item("@bob", "Bob (CEO)")?.actorHandle).toBe("bob");
  expect(item("@bob", "Bob (CEO)")?.actorName).toBe("Bob (CEO)");
  expect(item("-bob!", "Bob")?.actorHandle).toBe("bob");
  expect(item("!!!", "!!!")?.actorHandle).toBeUndefined();
  expect(item("!!!", "!!!")?.actorName).toBeUndefined();
});
