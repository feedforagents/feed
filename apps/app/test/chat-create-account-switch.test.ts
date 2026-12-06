// @vitest-environment happy-dom
// spec/social/messaging.md, "Story: Direct messages, chat messages, and reactions"
// spec/social/messaging.md, "Story: Create groups, invite to alpha groups, respond to invites, and leave"
import { afterEach, describe, expect, it, vi } from "vitest";
import { getStoreSnapshot, setStoreState } from "../src/web/store-core.ts";
import { createGroupChat, startDirectChat } from "../src/web/store-world.ts";
import { signOut } from "./account-switch-helpers.ts";
import { makeRawDirectChat } from "./app-test-helpers.tsx";
import { installDeferredFetchQueue, jsonResponse } from "./deferred-fetch.ts";
import { aliceViewer, resetWorldFeedStore } from "./moderation-fixtures.ts";

const bobViewer = { ...aliceViewer, accountId: "bob", handle: "bob", displayName: "Bob Trader" };

const directChat = makeRawDirectChat("chat-2", "bob", "Bob");

const createdGroupChat = {
  id: "chat-new",
  kind: "group",
  title: "Alpha Crew",
  createdBy: "alice",
  memberCount: 2,
  unreadCount: 0,
  members: [
    { memberId: "alice", memberKind: "user", handle: "alice", displayName: "Alice Player", avatarUrl: null, role: "owner" },
    { memberId: "bob", memberKind: "user", handle: "bob", displayName: "Bob Trader", avatarUrl: null, role: "member" },
  ],
};

async function settle(): Promise<void> {
  for (let i = 0; i < 30; i += 1) {
    await Promise.resolve();
  }
}

type Queue = ReturnType<typeof installDeferredFetchQueue>;

async function landChats(queue: Queue, creating: Promise<boolean>, chatsBody: unknown, messagesKey: string): Promise<boolean> {
  queue.resolveOldest("GET /api/chats", jsonResponse(chatsBody));
  queue.resolveOldest("GET /api/chats/invites", jsonResponse({ invites: [] }));
  await settle();
  queue.resolveOldest(messagesKey, jsonResponse({ messages: [] }));
  const ok = await creating;
  await settle();
  return ok;
}

async function landCreate(
  queue: Queue,
  creating: Promise<boolean>,
  postKey: string,
  postBody: unknown,
  postStatus: number,
  messagesKey: string,
): Promise<boolean> {
  queue.resolveOldest(postKey, jsonResponse(postBody, postStatus));
  await settle();
  return landChats(queue, creating, { chats: [] }, messagesKey);
}

async function runCreateThroughSignOut(
  create: () => Promise<boolean>,
  postKey: string,
  postBody: unknown,
  messagesKey: string,
  switchToBob: boolean,
): Promise<{ ok: boolean; routeBeforeLanding: string }> {
  const queue = installDeferredFetchQueue();
  resetWorldFeedStore({});
  const creating = create();
  await settle();
  await signOut(queue);
  if (switchToBob) {
    setStoreState({ viewer: bobViewer, chats: [], selectedChatId: null, chatMessages: [], statusMessage: null, errorMessage: null, toasts: [] });
  }
  const routeBeforeLanding = getStoreSnapshot().route;
  const ok = await landCreate(queue, creating, postKey, postBody, 201, messagesKey);
  return { ok, routeBeforeLanding };
}

async function runCreateThroughReloadSignOut(
  create: () => Promise<boolean>,
  postKey: string,
  postBody: unknown,
  chatsBody: unknown,
  messagesKey: string,
): Promise<{ ok: boolean; routeAfterSignOut: string }> {
  const queue = installDeferredFetchQueue();
  resetWorldFeedStore({});
  const creating = create();
  await settle();
  queue.resolveOldest(postKey, jsonResponse(postBody, 201));
  await settle();
  await signOut(queue);
  const routeAfterSignOut = getStoreSnapshot().route;
  const ok = await landChats(queue, creating, chatsBody, messagesKey);
  return { ok, routeAfterSignOut };
}

function expectSessionUntouched(viewerId: string | null, route: string, statusMessage: string | null): void {
  const s = getStoreSnapshot();
  expect(s.viewer?.accountId ?? null).toBe(viewerId);
  expect(s.route).toBe(route);
  expect(s.selectedChatId).toBeNull();
  expect(s.chatThreadOpen).toBe(false);
  expect(s.chats).toEqual([]);
  expect(s.statusMessage).toBe(statusMessage);
  expect(s.errorMessage).toBeNull();
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("chat creation replies that land after the account session ends", () => {
  it("a direct chat success in flight at sign-out does not navigate to Chats or select the new thread (spec/social/messaging.md, \"Story: Direct messages, chat messages, and reactions\")", async () => {
    const { ok, routeBeforeLanding } = await runCreateThroughSignOut(() => startDirectChat("bob"), "POST /api/chats/direct", { chat: directChat }, "GET /api/chats/chat-2/messages", false);
    expect(ok).toBe(true);
    expectSessionUntouched(null, routeBeforeLanding, "Signed out.");
  });

  it("a direct chat success in flight at an account switch does not write into the new account session (spec/social/messaging.md, \"Story: Direct messages, chat messages, and reactions\")", async () => {
    const { ok, routeBeforeLanding } = await runCreateThroughSignOut(() => startDirectChat("bob"), "POST /api/chats/direct", { chat: directChat }, "GET /api/chats/chat-2/messages", true);
    expect(ok).toBe(true);
    expectSessionUntouched("bob", routeBeforeLanding, null);
  });

  it("a direct chat failure in flight at sign-out shows no error to the signed-out visitor (spec/social/messaging.md, \"Story: Direct messages, chat messages, and reactions\")", async () => {
    const queue = installDeferredFetchQueue();
    resetWorldFeedStore({});
    const creating = startDirectChat("bob");
    await settle();
    await signOut(queue);
    queue.resolveOldest("POST /api/chats/direct", jsonResponse({ message: "Direct chat failed" }, 500));
    const ok = await creating;
    await settle();
    const s = getStoreSnapshot();
    expect(ok).toBe(false);
    expect(s.viewer).toBeNull();
    expect(s.errorMessage).toBeNull();
    expect(s.statusMessage).toBe("Signed out.");
  });

  it("a group creation success in flight at sign-out does not announce the group or select it (spec/social/messaging.md, \"Story: Create groups, invite to alpha groups, respond to invites, and leave\")", async () => {
    const { ok, routeBeforeLanding } = await runCreateThroughSignOut(() => createGroupChat("Alpha Crew", ["bob"]), "POST /api/chats/group", { chat: createdGroupChat }, "GET /api/chats/chat-new/messages", false);
    expect(ok).toBe(true);
    expectSessionUntouched(null, routeBeforeLanding, "Signed out.");
  });

  it("a group creation success in flight at an account switch does not write into the new account session (spec/social/messaging.md, \"Story: Create groups, invite to alpha groups, respond to invites, and leave\")", async () => {
    const { ok, routeBeforeLanding } = await runCreateThroughSignOut(() => createGroupChat("Alpha Crew", ["bob"]), "POST /api/chats/group", { chat: createdGroupChat }, "GET /api/chats/chat-new/messages", true);
    expect(ok).toBe(true);
    expectSessionUntouched("bob", routeBeforeLanding, null);
  });

  it("a direct chat success whose chats reload lands after sign-out does not select the new thread (spec/social/messaging.md, \"Story: Direct messages, chat messages, and reactions\")", async () => {
    const { ok, routeAfterSignOut } = await runCreateThroughReloadSignOut(
      () => startDirectChat("bob"),
      "POST /api/chats/direct",
      { chat: directChat },
      { chats: [directChat] },
      "GET /api/chats/chat-2/messages",
    );
    expect(ok).toBe(true);
    expectSessionUntouched(null, routeAfterSignOut, "Signed out.");
  });

  it("a group creation success whose chats reload lands after sign-out does not select the new group (spec/social/messaging.md, \"Story: Create groups, invite to alpha groups, respond to invites, and leave\")", async () => {
    const { ok, routeAfterSignOut } = await runCreateThroughReloadSignOut(
      () => createGroupChat("Alpha Crew", ["bob"]),
      "POST /api/chats/group",
      { chat: createdGroupChat },
      { chats: [createdGroupChat] },
      "GET /api/chats/chat-new/messages",
    );
    expect(ok).toBe(true);
    expectSessionUntouched(null, routeAfterSignOut, "Signed out.");
  });
});
