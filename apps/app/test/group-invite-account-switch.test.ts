// spec/social/messaging.md, "Story: Create groups, invite to alpha groups, respond to invites, and leave"
import { afterEach, describe, expect, it, vi } from "vitest";
import { getStoreSnapshot, setStoreState } from "../src/web/store-core.ts";
import { loadChats, resetAccountLoads, respondGroupInvite } from "../src/web/store-world.ts";
import type { AppAlphaInvite } from "../src/web/types.ts";
import { installDeferredFetch, jsonResponse } from "./deferred-fetch.ts";
import { aliceViewer } from "./moderation-fixtures.ts";

const bobViewer = { ...aliceViewer, accountId: "bob", handle: "bob", displayName: "Bob Player" };

function makeInvite(id: string, chatId: string, chatTitle: string): AppAlphaInvite {
  return {
    id,
    chatId,
    chatKind: "npc_alpha",
    isAlpha: true,
    actorHandle: "carol",
    actorDisplayName: "Carol",
    actorAvatarUrl: null,
    chatTitle,
    tier: "tier_1",
    status: "pending",
  };
}

function seedAliceInvite() {
  const pending = installDeferredFetch();
  setStoreState({
    viewer: aliceViewer,
    route: "Notifications",
    alphaInvites: [makeInvite("inv-1", "chat-alpha-1", "Alpha Room")],
    notifications: [],
    statusMessage: null,
    errorMessage: null,
    toasts: [],
  });
  return pending;
}

function startSession(viewer: typeof aliceViewer): void {
  resetAccountLoads();
  setStoreState({
    viewer,
    alphaInvites: [makeInvite("inv-next", "chat-next", "Next Room")],
    notifications: [],
    statusMessage: null,
    errorMessage: null,
    toasts: [],
  });
}

async function flushMicrotasks(): Promise<void> {
  for (let i = 0; i < 12; i++) await Promise.resolve();
}

async function acceptInviteAndWaitForReload(pending: ReturnType<typeof installDeferredFetch>): Promise<{ responding: Promise<void> }> {
  const responding = respondGroupInvite("inv-1", true);
  pending.get("POST /api/chats/invites/inv-1/respond")?.resolve(jsonResponse({ ok: true }));
  await vi.waitFor(() => expect(pending.has("GET /api/chats")).toBe(true));
  return { responding };
}

function resolveReloadFetches(pending: ReturnType<typeof installDeferredFetch>, chats: ReadonlyArray<unknown> = []): void {
  pending.get("GET /api/chats")?.resolve(jsonResponse({ chats }));
  pending.get("GET /api/chats/invites")?.resolve(jsonResponse({ invites: [] }));
  pending.get("GET /api/notifications")?.resolve(jsonResponse({ notifications: [], unreadCount: 0 }));
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("group invite response after an account switch", () => {
  it.each([
    { viewer: bobViewer, change: "switching accounts" },
    { viewer: aliceViewer, change: "signing back into the same account" },
  ])('does not show a previous session join notice or reload chats after $change (spec/social/messaging.md, "Story: Create groups, invite to alpha groups, respond to invites, and leave")', async ({ viewer }) => {
    const pending = seedAliceInvite();
    const responding = respondGroupInvite("inv-1", true);
    startSession(viewer);
    pending.get("POST /api/chats/invites/inv-1/respond")?.resolve(jsonResponse({ ok: true }));
    await flushMicrotasks();
    const triggeredReload = pending.has("GET /api/chats");
    resolveReloadFetches(pending);
    await responding;

    const s = getStoreSnapshot();
    expect({
      viewer: s.viewer?.accountId,
      status: s.statusMessage,
      error: s.errorMessage,
      invites: s.alphaInvites.map((inv) => inv.id),
      extraChatLoad: triggeredReload,
    }).toEqual({
      viewer: viewer.accountId,
      status: null,
      error: null,
      invites: ["inv-next"],
      extraChatLoad: false,
    });
  });

  it('does not show the previous account invite refusal error after an account switch (spec/social/messaging.md, "Story: Create groups, invite to alpha groups, respond to invites, and leave")', async () => {
    const pending = seedAliceInvite();
    const responding = respondGroupInvite("inv-1", false);
    startSession(bobViewer);
    pending.get("POST /api/chats/invites/inv-1/respond")?.resolve(jsonResponse({ message: "Invite expired" }, 410));
    await responding;

    const s = getStoreSnapshot();
    expect({
      viewer: s.viewer?.accountId,
      status: s.statusMessage,
      error: s.errorMessage,
    }).toEqual({
      viewer: "bob",
      status: null,
      error: null,
    });
  });

  it('still updates invites and shows the join notice when the account did not switch (spec/social/messaging.md, "Story: Create groups, invite to alpha groups, respond to invites, and leave")', async () => {
    const pending = seedAliceInvite();
    const { responding } = await acceptInviteAndWaitForReload(pending);
    resolveReloadFetches(pending);
    await responding;

    const s = getStoreSnapshot();
    expect({
      status: s.statusMessage,
      error: s.errorMessage,
      invites: s.alphaInvites,
    }).toEqual({
      status: "Joined group.",
      error: null,
      invites: [],
    });
  });

  it('does not show the previous refresh error after signing back into the same account (spec/social/messaging.md, "Story: Create groups, invite to alpha groups, respond to invites, and leave")', async () => {
    const pending = seedAliceInvite();
    const { responding } = await acceptInviteAndWaitForReload(pending);
    pending.get("GET /api/chats")?.resolve(jsonResponse({ message: "Chats unavailable" }, 500));
    pending.get("GET /api/chats/invites")?.resolve(jsonResponse({ invites: [] }));
    await flushMicrotasks();

    startSession(aliceViewer);
    pending.get("GET /api/notifications")?.resolve(jsonResponse({ notifications: [], unreadCount: 0 }));
    await responding;

    expect(getStoreSnapshot().errorMessage).toBeNull();
  });

  it('does not apply the joined thread response after moving to another session with the same chat selected (spec/social/messaging.md, "Story: Create groups, invite to alpha groups, respond to invites, and leave")', async () => {
    const pending = seedAliceInvite();
    const sharedGroup = { id: "chat-alpha-1", kind: "npc_alpha", title: "Alpha Room" };
    setStoreState({ route: "Chats", selectedChatId: null, chatMessages: [], chatThreadOpen: false });
    const { responding } = await acceptInviteAndWaitForReload(pending);
    resolveReloadFetches(pending, [sharedGroup]);

    const messagesUrl = `GET /api/chats/${sharedGroup.id}/messages`;
    await vi.waitFor(() => expect(pending.has(messagesUrl)).toBe(true));
    startSession(bobViewer);
    setStoreState({ route: "Notifications", selectedChatId: null, chatMessages: [] });
    const loadingBobChatList = loadChats(false);
    resolveReloadFetches(pending, [sharedGroup]);
    await loadingBobChatList;
    expect(getStoreSnapshot().selectedChatId).toBe(sharedGroup.id);

    pending.get(messagesUrl)?.resolve(jsonResponse({ messages: [{ id: "msg-1", senderId: aliceViewer.accountId, content: "Welcome to Alpha Room" }] }));
    await responding;

    expect(getStoreSnapshot().chatMessages).toEqual([]);
  });
});
