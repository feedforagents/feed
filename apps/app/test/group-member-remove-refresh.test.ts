// @vitest-environment happy-dom
// spec/social/messaging.md, "Story: Create groups, invite to alpha groups, respond to invites, and leave"
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { getStoreSnapshot, setStoreState } from "../src/web/store-core.ts";
import { removeGroupMember } from "../src/web/store-world.ts";
import {
  makeGroupMember,
  makeSeedGroupChat,
  makeViewerSession,
  seedChatsRouteState,
  stubFetchByUrl,
} from "./app-test-helpers.tsx";

const viewer = makeViewerSession({ displayName: "Alice" });
const carolViewer = makeViewerSession({ accountId: "carol", handle: "carol", displayName: "Carol" });

const serverChatAfterRemove = {
  id: "chat-1",
  kind: "group",
  title: "Group Chat",
  createdBy: "alice",
  memberCount: 2,
  unreadCount: 0,
  members: [makeGroupMember("alice", "owner"), makeGroupMember("bob", "member")],
};

function stubRemoveWithChats(
  chats: () => Promise<Response>,
  deleteBody: Record<string, unknown> = { chatId: "chat-1", memberId: "carol", removed: true },
  onDelete?: () => void,
): void {
  stubFetchByUrl((url, init) => {
    const method = init?.method ?? "GET";
    if (/^\/api\/chats\/chat-1\/members\/[^/]+$/.test(url.pathname) && method === "DELETE") {
      onDelete?.();
      return Promise.resolve(Response.json(deleteBody));
    }
    if (url.pathname === "/api/chats") return chats();
    if (url.pathname === "/api/chats/invites") return Promise.resolve(Response.json({ invites: [] }));
    return Promise.resolve(Response.json({}, { status: 404 }));
  }, "http://localhost");
}

function chatsUnavailable(): Promise<Response> {
  return Promise.resolve(Response.json({ message: "Chats unavailable" }, { status: 500 }));
}

function switchToCarol(): void {
  setStoreState({
    viewer: carolViewer,
    chats: [],
    selectedChatId: null,
    chatMessages: [],
    errorMessage: null,
    statusMessage: null,
    toasts: [],
  });
}

function expectRosterAfterRemove(ok: boolean) {
  const s = getStoreSnapshot();
  const chat = s.chats.find((c) => c.id === "chat-1");
  expect(ok).toBe(true);
  expect(chat?.memberCount).toBe(2);
  expect(chat?.members.map((m) => m.memberId)).toEqual(["alice", "bob"]);
  return s;
}

function expectNoNoticeAfterSwitch(ok: boolean): void {
  const s = getStoreSnapshot();
  expect(ok).toBe(false);
  expect(s.viewer?.accountId).toBe("carol");
  expect(s.statusMessage).toBeNull();
  expect(s.errorMessage).toBeNull();
}

beforeEach(() => {
  seedChatsRouteState(viewer, [makeSeedGroupChat()], "chat-1");
});

afterEach(() => {
  vi.unstubAllGlobals();
});

it("drops the removed member from the roster after a successful removal (spec/social/messaging.md, \"Story: Create groups, invite to alpha groups, respond to invites, and leave\")", async () => {
  stubRemoveWithChats(() => Promise.resolve(Response.json({ chats: [serverChatAfterRemove] })));

  const ok = await removeGroupMember("chat-1", "carol");

  const s = expectRosterAfterRemove(ok);
  expect(s.statusMessage).toBe("Member removed from group.");
  expect(s.errorMessage).toBeNull();
});

it("drops the removed member from the roster when the chat list reload fails after a removal (spec/social/messaging.md, \"Story: Create groups, invite to alpha groups, respond to invites, and leave\")", async () => {
  stubRemoveWithChats(chatsUnavailable);

  const ok = await removeGroupMember("chat-1", "carol");

  expectRosterAfterRemove(ok);
});

it("drops the removed member from the roster when the chat list reload returns the pre-removal roster (spec/social/messaging.md, \"Story: Create groups, invite to alpha groups, respond to invites, and leave\")", async () => {
  stubRemoveWithChats(() => Promise.resolve(Response.json({ chats: [makeSeedGroupChat()] })));

  const ok = await removeGroupMember("chat-1", "carol");

  const s = expectRosterAfterRemove(ok);
  expect(s.errorMessage).toBeNull();
});

it("reports the failed roster refresh after a successful removal instead of silently keeping the removed member listed (spec/social/messaging.md, \"Story: Create groups, invite to alpha groups, respond to invites, and leave\")", async () => {
  stubRemoveWithChats(chatsUnavailable);

  const ok = await removeGroupMember("chat-1", "carol");

  const s = getStoreSnapshot();
  expect(ok).toBe(true);
  expect(s.statusMessage).toBe("Member removed from group.");
  expect(s.errorMessage).toBe("Member removed, but the member list failed to refresh.");
});

it("drops the removed member by handle when the removal reply omits the member id and the reload fails (spec/social/messaging.md, \"Story: Create groups, invite to alpha groups, respond to invites, and leave\")", async () => {
  stubRemoveWithChats(chatsUnavailable, { chatId: "chat-1", removed: true });

  const ok = await removeGroupMember("chat-1", "@Carol");

  expectRosterAfterRemove(ok);
});

it("does not notify the next account when the viewer switches while the removal is in flight (spec/social/messaging.md, \"Story: Create groups, invite to alpha groups, respond to invites, and leave\")", async () => {
  stubRemoveWithChats(
    () => Promise.resolve(Response.json({ chats: [serverChatAfterRemove] })),
    { chatId: "chat-1", memberId: "carol", removed: true },
    switchToCarol,
  );

  const ok = await removeGroupMember("chat-1", "carol");

  expectNoNoticeAfterSwitch(ok);
});

it("does not notify the next account when the viewer switches while the roster reload is in flight (spec/social/messaging.md, \"Story: Create groups, invite to alpha groups, respond to invites, and leave\")", async () => {
  stubRemoveWithChats(() => {
    switchToCarol();
    return chatsUnavailable();
  });

  const ok = await removeGroupMember("chat-1", "carol");

  expectNoNoticeAfterSwitch(ok);
});
