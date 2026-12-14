import { expect, it } from "vitest";
import { decodeAlphaInvites } from "../src/web/types.ts";

it("an alpha invite spelled UserGroup and Pending is still a pending group invite", () => {
  const invites = decodeAlphaInvites([
    { id: "inv-1", chatId: "chat-1", chatKind: "UserGroup", status: "Pending" },
    { id: "inv-2", chatId: "chat-2", chatKind: "NpcAlpha", status: "PENDING" },
    { id: "inv-3", chatId: "chat-3", chatKind: "user_group", status: "Accepted" },
  ]);
  expect(invites.map((invite) => [invite.id, invite.chatKind, invite.status])).toEqual([
    ["inv-1", "user_group", "pending"],
    ["inv-2", "npc_alpha", "pending"],
  ]);
});
