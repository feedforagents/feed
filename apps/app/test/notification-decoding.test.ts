// spec/social/moderation.md, "Story: In-app notifications and Social-mode presentation filtering"
import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

it("reads notification kind, market kind, and invite status with trailing punctuation as the bare values", () => {
  const { items } = decodeNotifications([
    { id: "n-1", kind: "market_resolved!", marketKind: "prediction!", marketId: "mkt-1", title: "Resolved" },
    { id: "n-2", kind: "group_invite!", inviteStatus: "pending!", title: "Invite" },
    { id: "n-3", kind: "follow!", title: "Follow" },
  ]);
  expect(items.map((item) => item.eventKind)).toEqual(["MarketResolved", "GroupInvite", "SocialFollow"]);
  expect(items[0]?.marketKind).toBe("prediction");
  expect(items[0]?.isGameOnly).toBe(true);
  expect(items[1]?.item.invitePending).toBe(true);
});

it("reads notification kind, market kind, and invite status with trailing punctuation as the bare values (trailing underscore)", () => {
  const { items } = decodeNotifications([
    { id: "n-1", kind: "market_resolved_", marketKind: "prediction_", marketId: "mkt-1", title: "Resolved" },
    { id: "n-2", kind: "group_invite_", inviteStatus: "pending_", title: "Invite" },
    { id: "n-3", kind: "follow_", title: "Follow" },
  ]);
  expect(items.map((item) => item.eventKind)).toEqual(["MarketResolved", "GroupInvite", "SocialFollow"]);
  expect(items[0]?.marketKind).toBe("prediction");
  expect(items[0]?.isGameOnly).toBe(true);
  expect(items[1]?.item.invitePending).toBe(true);
});
