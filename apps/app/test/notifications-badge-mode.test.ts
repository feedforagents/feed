// spec/social/moderation.md, "Story: In-app notifications and Social-mode presentation filtering"
import { afterEach, describe, expect, it, vi } from "vitest";
import { getStoreSnapshot, setStoreState } from "../src/web/store-core.ts";
import { clearNotifications, loadNotifications, markNotificationRead } from "../src/web/store-world.ts";
import { decodeNotifications } from "../src/web/types.ts";
import { installDeferredFetchQueue, jsonResponse } from "./deferred-fetch.ts";

function viewerWithMode(uiMode: "game" | "social") {
  return {
    accountId: "acct-player-1",
    handle: "alice",
    displayName: "Alice Trader",
    bio: "",
    avatarUrl: null,
    bannerUrl: null,
    phoneLast2: "01",
    phoneVerifiedAt: null,
    emailMasked: null,
    emailVerifiedAt: null,
    uiMode,
    balanceCents: 10500,
    startingGrantCents: 10000,
    isAdmin: false,
    isReviewer: true,
    agentGrant: null,
  };
}

const gameEraPayload = {
  notifications: [
    { id: "notif-market", kind: "market_resolved", title: "Market resolved", read: false, createdAt: Date.now() - 30_000 },
    { id: "notif-follow", kind: "follow", actorHandle: "bob", actorName: "Bob", title: "Bob followed you", read: false, createdAt: Date.now() - 60_000 },
  ],
  unreadCount: 2,
};

afterEach(() => {
  vi.unstubAllGlobals();
});

async function flushMicrotasks(): Promise<void> {
  for (let i = 0; i < 10; i++) await Promise.resolve();
}

function failureResponse(): Response {
  return new Response(JSON.stringify({ message: "boom" }), { status: 500, headers: { "content-type": "application/json" } });
}

async function runMergeScenario(uiMode: "game" | "social", refetchPayload: unknown): Promise<number> {
  const queue = installDeferredFetchQueue();
  const seeded = decodeNotifications(gameEraPayload);
  setStoreState({ viewer: viewerWithMode(uiMode), notifications: seeded.items, unreadNotifications: 2 });

  const firstLoad = loadNotifications();
  const secondLoad = loadNotifications();
  const marking = markNotificationRead("notif-follow");
  queue.resolveOldest("POST /api/notifications/read", jsonResponse({}));
  await marking;

  queue.resolveOldest("GET /api/notifications", jsonResponse(refetchPayload));
  await firstLoad;
  await flushMicrotasks();

  queue.resolveOldest("GET /api/notifications", failureResponse());
  await secondLoad;
  await flushMicrotasks();
  queue.resolveOldest("GET /api/notifications", failureResponse());
  await flushMicrotasks();

  return getStoreSnapshot().unreadNotifications;
}

describe("notifications badge in SocialMode", () => {
  it('a discarded refetch merge does not count a suppressed market notification in the badge (spec/social/moderation.md, "Story: In-app notifications and Social-mode presentation filtering")', async () => {
    const socialPayloadAfterRead = {
      notifications: [
        { id: "notif-follow", kind: "follow", actorHandle: "bob", actorName: "Bob", title: "Bob followed you", read: true, createdAt: Date.now() - 60_000 },
      ],
      unreadCount: 0,
    };
    expect(await runMergeScenario("social", socialPayloadAfterRead)).toBe(0);
  });

  it('the same merge still counts the market notification in GameMode (spec/social/moderation.md, "Story: In-app notifications and Social-mode presentation filtering")', async () => {
    const gamePayloadAfterRead = {
      notifications: [
        { id: "notif-market", kind: "market_resolved", title: "Market resolved", read: false, createdAt: Date.now() - 30_000 },
        { id: "notif-follow", kind: "follow", actorHandle: "bob", actorName: "Bob", title: "Bob followed you", read: true, createdAt: Date.now() - 60_000 },
      ],
      unreadCount: 1,
    };
    expect(await runMergeScenario("game", gamePayloadAfterRead)).toBe(1);
  });
});

async function runClearScenario(uiMode: "game" | "social"): Promise<number> {
  const queue = installDeferredFetchQueue();
  setStoreState({ viewer: viewerWithMode(uiMode), notifications: [], unreadNotifications: 0 });
  const staleLoad = loadNotifications();
  const clearing = clearNotifications();
  queue.resolveOldest("GET /api/notifications", jsonResponse(gameEraPayload));
  await staleLoad;
  await flushMicrotasks();
  queue.resolveOldest("DELETE /api/notifications", jsonResponse({}));
  await clearing;
  await flushMicrotasks();
  return getStoreSnapshot().unreadNotifications;
}

describe("notifications badge after clear in SocialMode", () => {
  it('clearing while a stale Game-mode load lands does not count a suppressed market notification in the badge (spec/social/moderation.md, "Story: In-app notifications and Social-mode presentation filtering")', async () => {
    expect(await runClearScenario("social")).toBe(1);
  });

  it('the same clear still counts the market notification in GameMode (spec/social/moderation.md, "Story: In-app notifications and Social-mode presentation filtering")', async () => {
    expect(await runClearScenario("game")).toBe(2);
  });
});
