// @vitest-environment happy-dom
// spec/social/messaging.md, "Story: Create groups, invite to alpha groups, respond to invites, and leave"
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { getStoreSnapshot, setStoreState } from "../src/web/store-core.ts";
import { inviteToGroupChat } from "../src/web/store-world.ts";
import {
  makeGroupMember,
  makeSeedGroupChat,
  makeViewerSession,
  seedChatsRouteState,
  stubFetchByUrl,
} from "./app-test-helpers.tsx";

const alice = makeViewerSession({ displayName: "Alice" });
const carol = makeViewerSession({ accountId: "carol", handle: "carol", displayName: "Carol" });

const carolChatRaw = {
  id: "chat-2",
  kind: "group",
  title: "Carol Group",
  createdBy: "carol",
  memberCount: 1,
  unreadCount: 0,
  members: [makeGroupMember("carol", "owner")],
};

function stubHeldInvite(gate: { promise: Promise<void> }, inviteStatus = 200): void {
  stubFetchByUrl(async (url, init) => {
    if (url.pathname === "/api/chats/chat-1/invite" && init?.method === "POST") {
      await gate.promise;
      return inviteStatus === 200
        ? Response.json({ invited: true })
        : Response.json({ message: "Target is already invited" }, { status: inviteStatus });
    }
    if (url.pathname === "/api/chats") return Response.json({ chats: [carolChatRaw] });
    if (url.pathname === "/api/chats/invites") return Response.json({ invites: [] });
    if (url.pathname === "/api/chats/chat-2/messages") return Response.json({ messages: [] });
    return Response.json({}, { status: 404 });
  }, "http://localhost");
}

function switchToCarolViewingChat2(): void {
  const seed = { ...makeSeedGroupChat(), id: "chat-2", title: "Carol Group", memberCount: 1, members: makeSeedGroupChat().members.slice(0, 1) };
  seedChatsRouteState(carol, [seed], "chat-2");
}

beforeEach(() => {
  seedChatsRouteState(alice, [makeSeedGroupChat()], "chat-1");
});

afterEach(() => {
  vi.unstubAllGlobals();
});

it("drops an invite success that lands after an account switch (spec/social/messaging.md, \"Story: Create groups, invite to alpha groups, respond to invites, and leave\")", async () => {
  const gate = Promise.withResolvers<void>();
  stubHeldInvite(gate);

  const inviting = inviteToGroupChat("chat-1", "dave");
  switchToCarolViewingChat2();
  gate.resolve();
  const ok = await inviting;

  const s = getStoreSnapshot();
  expect(ok).toBe(false);
  expect(s.statusMessage).toBeNull();
  expect(s.errorMessage).toBeNull();
  expect(s.toasts.some((t) => t.message === "Invited @dave to group.")).toBe(false);
  expect(s.selectedChatId).toBe("chat-2");
});

it("drops an invite failure that lands after an account switch (spec/social/messaging.md, \"Story: Create groups, invite to alpha groups, respond to invites, and leave\")", async () => {
  const gate = Promise.withResolvers<void>();
  stubHeldInvite(gate, 409);

  const inviting = inviteToGroupChat("chat-1", "dave");
  switchToCarolViewingChat2();
  gate.resolve();
  const ok = await inviting;

  const s = getStoreSnapshot();
  expect(ok).toBe(false);
  expect(s.errorMessage).toBeNull();
  expect(s.statusMessage).toBeNull();
  expect(s.toasts.some((t) => t.message === "Target is already invited")).toBe(false);
});

it("drops an invite success that lands after sign-out (spec/social/messaging.md, \"Story: Create groups, invite to alpha groups, respond to invites, and leave\")", async () => {
  const gate = Promise.withResolvers<void>();
  stubHeldInvite(gate);

  const inviting = inviteToGroupChat("chat-1", "dave");
  setStoreState({ viewer: null, chats: [], selectedChatId: null, statusMessage: "Signed out.", toasts: [] });
  gate.resolve();
  const ok = await inviting;

  const s = getStoreSnapshot();
  expect(ok).toBe(false);
  expect(s.statusMessage).toBe("Signed out.");
  expect(s.toasts.some((t) => t.message === "Invited @dave to group.")).toBe(false);
});

it("reports an invite success for the account that sent it (spec/social/messaging.md, \"Story: Create groups, invite to alpha groups, respond to invites, and leave\")", async () => {
  const gate = Promise.withResolvers<void>();
  stubHeldInvite(gate);

  const inviting = inviteToGroupChat("chat-1", "@dave");
  gate.resolve();
  const ok = await inviting;

  const s = getStoreSnapshot();
  expect(ok).toBe(true);
  expect(s.statusMessage).toBe("Invited @dave to group.");
  expect(s.errorMessage).toBeNull();
});

it("reports an invite failure for the account that sent it (spec/social/messaging.md, \"Story: Create groups, invite to alpha groups, respond to invites, and leave\")", async () => {
  const gate = Promise.withResolvers<void>();
  stubHeldInvite(gate, 409);

  const inviting = inviteToGroupChat("chat-1", "dave");
  gate.resolve();
  const ok = await inviting;

  expect(ok).toBe(false);
  expect(getStoreSnapshot().errorMessage).toBe("Target is already invited");
});
