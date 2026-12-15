import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

it("read a notification kind case-insensitively", () => {
  const payload = decodeNotifications([
    { id: "n1", kind: "Mention" },
    { id: "n2", kind: "LIKE" },
    { id: "n3", kind: "GroupInvite" },
    { id: "n4", kind: "chat_message" },
    { id: "n5", kind: "MarketResolved" },
    { id: "n6", kind: "reply" },
  ]);
  expect(payload.items.map((n) => n.eventKind)).toEqual([
    "SocialMention",
    "SocialLike",
    "GroupInvite",
    "ChatMessage",
    "MarketResolved",
    "SocialReply",
  ]);
});
