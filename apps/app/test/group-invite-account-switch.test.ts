// spec/social/messaging.md, "Story: Create groups, invite to alpha groups, respond to invites, and leave"
import { afterEach, describe, expect, it, vi } from "vitest";
import { getStoreSnapshot, setStoreState } from "../src/web/store-core.ts";
import { respondGroupInvite } from "../src/web/store-world.ts";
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

function switchToBobSession(): void {
  setStoreState({
    viewer: bobViewer,
    alphaInvites: [makeInvite("inv-bob", "chat-bob", "Bob Room")],
    notifications: [],
    statusMessage: null,
    errorMessage: null,
    toasts: [],
  });
}

async function flushMicrotasks(): Promise<void> {
  for (let i = 0; i < 12; i++) await Promise.resolve();
}

function resolveReloadFetches(pending: ReturnType<typeof installDeferredFetch>): void {
  pending.get("GET /api/chats")?.resolve(jsonResponse({ chats: [] }));
  pending.get("GET /api/chats/invites")?.resolve(jsonResponse({ invites: [] }));
  pending.get("GET /api/notifications")?.resolve(jsonResponse({ notifications: [], unreadCount: 0 }));
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("group invite response after an account switch", () => {
  it('does not show the previous account join notice or reload chats after an account switch (spec/social/messaging.md, "Story: Create groups, invite to alpha groups, respond to invites, and leave")', async () => {
    const pending = seedAliceInvite();
    const responding = respondGroupInvite("inv-1", true);
    switchToBobSession();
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
      viewer: "bob",
      status: null,
      error: null,
      invites: ["inv-bob"],
      extraChatLoad: false,
    });
  });

  it('does not show the previous account invite refusal error after an account switch (spec/social/messaging.md, "Story: Create groups, invite to alpha groups, respond to invites, and leave")', async () => {
    const pending = seedAliceInvite();
    const responding = respondGroupInvite("inv-1", false);
    switchToBobSession();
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
    const responding = respondGroupInvite("inv-1", true);
    pending.get("POST /api/chats/invites/inv-1/respond")?.resolve(jsonResponse({ ok: true }));
    await vi.waitFor(() => expect(pending.has("GET /api/chats")).toBe(true));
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
});
