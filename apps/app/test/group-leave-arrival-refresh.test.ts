// @vitest-environment happy-dom
// spec/social/messaging.md, "Story: Create groups, invite to alpha groups, respond to invites, and leave"
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { getStoreSnapshot } from "../src/web/store-core.ts";
import { deleteGroupChat, leaveGroupChat } from "../src/web/store-world.ts";
import { makeGroupMember, makeSeedGroupChat, makeViewerSession, seedChatsRouteState, stubFetchByUrl, stubGroupMutationWithChats } from "./app-test-helpers.tsx";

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

it("leaves a non-selected group without reloading the open thread when the message endpoint fails (spec/social/messaging.md, \"Story: Create groups, invite to alpha groups, respond to invites, and leave\")", async () => {
  seedChatsRouteState(
    viewer,
    [{ ...makeSeedGroupChat(), isOwner: false }, { ...makeSeedGroupChat(), id: "chat-2", title: "Other Group" }],
    "chat-2",
  );
  let messageCalls = 0;
  stubFetchByUrl((url, init) => {
    if (url.pathname === "/api/chats/chat-1/leave" && (init?.method ?? "GET") === "POST") {
      return Promise.resolve(Response.json({ ok: true }));
    }
    if (url.pathname === "/api/chats") {
      return Promise.resolve(Response.json({ chats: [{ ...rawGroup, id: "chat-2", title: "Other Group" }] }));
    }
    if (url.pathname === "/api/chats/invites") return Promise.resolve(Response.json({ invites: [] }));
    if (url.pathname.endsWith("/messages")) {
      messageCalls += 1;
      return Promise.resolve(Response.json({ message: "Messages unavailable" }, { status: 500 }));
    }
    return Promise.resolve(Response.json({}, { status: 404 }));
  }, "http://localhost");

  const ok = await leaveGroupChat("chat-1");

  const s = getStoreSnapshot();
  expect(ok).toBe(true);
  expect(s.chats.find((c) => c.id === "chat-1")).toBeUndefined();
  expect(s.selectedChatId).toBe("chat-2");
  expect(messageCalls).toBe(0);
  expect(s.errorMessage).toBeNull();
  expect(s.statusMessage).toBe("Left group chat.");
});

it("reports the chat list refresh failure when leaving the selected group and both reloads fail (spec/social/messaging.md, \"Story: Create groups, invite to alpha groups, respond to invites, and leave\")", async () => {
  seedChatsRouteState(
    viewer,
    [{ ...makeSeedGroupChat(), isOwner: false }, { ...makeSeedGroupChat(), id: "chat-2", title: "Other Group" }],
    "chat-1",
  );
  stubFetchByUrl((url, init) => {
    if (url.pathname === "/api/chats/chat-1/leave" && (init?.method ?? "GET") === "POST") {
      return Promise.resolve(Response.json({ ok: true }));
    }
    if (url.pathname === "/api/chats") {
      return Promise.resolve(Response.json({ message: "Chats unavailable" }, { status: 500 }));
    }
    if (url.pathname === "/api/chats/invites") return Promise.resolve(Response.json({ invites: [] }));
    if (url.pathname.endsWith("/messages")) {
      return Promise.resolve(Response.json({ message: "Messages unavailable" }, { status: 500 }));
    }
    return Promise.resolve(Response.json({}, { status: 404 }));
  }, "http://localhost");

  const ok = await leaveGroupChat("chat-1");

  const s = getStoreSnapshot();
  expect(ok).toBe(true);
  expect(s.chats.find((c) => c.id === "chat-1")).toBeUndefined();
  expect(s.selectedChatId).toBe("chat-2");
  expect(s.errorMessage).toBe("Chat list failed to refresh.");
});
