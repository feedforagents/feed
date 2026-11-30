// @vitest-environment happy-dom
// spec/social/messaging.md, "Story: Create groups, invite to alpha groups, respond to invites, and leave"
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { getStoreSnapshot } from "../src/web/store-core.ts";
import { deleteGroupChat, leaveGroupChat } from "../src/web/store-world.ts";
import { makeGroupMember, makeSeedGroupChat, makeViewerSession, seedChatsRouteState, stubGroupMutationWithChats } from "./app-test-helpers.tsx";

const viewer = makeViewerSession({ displayName: "Alice" });

const rawGroup = {
  id: "chat-1",
  kind: "group",
  title: "Group Chat",
  createdBy: "bob",
  memberCount: 3,
  unreadCount: 0,
  members: [makeGroupMember("bob", "owner"), makeGroupMember("alice", "member"), makeGroupMember("carol", "member")],
};

function seedMemberGroup(): void {
  seedChatsRouteState(viewer, [{ ...makeSeedGroupChat(), isOwner: false }], "chat-1");
}

function seedOwnerGroup(): void {
  seedChatsRouteState(viewer, [makeSeedGroupChat()], "chat-1");
}

function expectGroupGone(ok: boolean): void {
  const s = getStoreSnapshot();
  expect(ok).toBe(true);
  expect(s.chats.find((c) => c.id === "chat-1")).toBeUndefined();
  expect(s.selectedChatId).toBeNull();
}

beforeEach(() => {
  seedMemberGroup();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

it("removes the left group on arrival when the chat list reload returns the pre-leave list (spec/social/messaging.md, \"Story: Create groups, invite to alpha groups, respond to invites, and leave\")", async () => {
  stubGroupMutationWithChats(
    "/api/chats/chat-1/leave",
    "POST",
    () => Promise.resolve(Response.json({ ok: true })),
    () => Promise.resolve(Response.json({ chats: [rawGroup] })),
  );

  const ok = await leaveGroupChat("chat-1");

  expectGroupGone(ok);
  expect(getStoreSnapshot().statusMessage).toBe("Left group chat.");
});

it("removes the left group on arrival when the chat list reload fails after leaving (spec/social/messaging.md, \"Story: Create groups, invite to alpha groups, respond to invites, and leave\")", async () => {
  stubGroupMutationWithChats(
    "/api/chats/chat-1/leave",
    "POST",
    () => Promise.resolve(Response.json({ ok: true })),
    () => Promise.resolve(Response.json({ message: "Chats unavailable" }, { status: 500 })),
  );

  const ok = await leaveGroupChat("chat-1");

  expectGroupGone(ok);
});

it("removes the deleted group on arrival when the chat list reload returns the pre-delete list (spec/social/messaging.md, \"Story: Create groups, invite to alpha groups, respond to invites, and leave\")", async () => {
  seedOwnerGroup();
  stubGroupMutationWithChats(
    "/api/chats/chat-1",
    "DELETE",
    () => Promise.resolve(Response.json({ ok: true })),
    () => Promise.resolve(Response.json({ chats: [rawGroup] })),
  );

  const ok = await deleteGroupChat("chat-1");

  expectGroupGone(ok);
  expect(getStoreSnapshot().statusMessage).toBe("Group chat deleted.");
});

it("keeps the group listed when leaving itself fails (spec/social/messaging.md, \"Story: Create groups, invite to alpha groups, respond to invites, and leave\")", async () => {
  stubGroupMutationWithChats(
    "/api/chats/chat-1/leave",
    "POST",
    () => Promise.resolve(Response.json({ message: "Leave failed" }, { status: 500 })),
    () => Promise.resolve(Response.json({ chats: [rawGroup] })),
  );

  const ok = await leaveGroupChat("chat-1");

  const s = getStoreSnapshot();
  expect(ok).toBe(false);
  expect(s.chats.find((c) => c.id === "chat-1")).toBeDefined();
  expect(s.errorMessage).toBe("Leave failed");
});

it("removes the left group when the chat list reload already reflects the leave (spec/social/messaging.md, \"Story: Create groups, invite to alpha groups, respond to invites, and leave\")", async () => {
  stubGroupMutationWithChats(
    "/api/chats/chat-1/leave",
    "POST",
    () => Promise.resolve(Response.json({ ok: true })),
    () => Promise.resolve(Response.json({ chats: [] })),
  );

  const ok = await leaveGroupChat("chat-1");

  expectGroupGone(ok);
});
