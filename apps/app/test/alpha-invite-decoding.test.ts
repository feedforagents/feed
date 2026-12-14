// spec/social/messaging.md, "Story: Create groups, invite to alpha groups, respond to invites, and leave"
import { expect, it } from "vitest";
import { decodeAlphaInvites } from "../src/web/types.ts";

it("reads alpha invite kind and status with trailing punctuation as the bare values", () => {
  const invites = decodeAlphaInvites([
    { id: "inv-1", chatId: "chat-1", chatKind: "user_group!", status: "pending!" },
    { id: "inv-2", chatId: "chat-2", chatKind: "npc_alpha!", status: "pending" },
    { id: "inv-3", chatId: "chat-3", chatKind: "npc_alpha", status: "accepted!" },
  ]);
  expect(invites.map((invite) => [invite.id, invite.chatKind, invite.status])).toEqual([
    ["inv-1", "user_group", "pending"],
    ["inv-2", "npc_alpha", "pending"],
  ]);
});

it("reads alpha invite kind and status with trailing punctuation as the bare values (trailing underscore)", () => {
  const invites = decodeAlphaInvites([
    { id: "inv-1", chatId: "chat-1", chatKind: "user_group_", status: "pending_" },
    { id: "inv-2", chatId: "chat-2", chatKind: "npc_alpha_", status: "pending" },
    { id: "inv-3", chatId: "chat-3", chatKind: "npc_alpha", status: "accepted_" },
  ]);
  expect(invites.map((invite) => [invite.id, invite.chatKind, invite.status])).toEqual([
    ["inv-1", "user_group", "pending"],
    ["inv-2", "npc_alpha", "pending"],
  ]);
});
