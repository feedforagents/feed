// spec/social/moderation.md, "Story: In-app notifications and Social-mode presentation filtering"
import { afterEach, describe, expect, it, vi } from "vitest";
import { getStoreSnapshot, setStoreState } from "../src/web/store-core.ts";
import { loadNotifications, markNotificationRead } from "../src/web/store-world.ts";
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

describe("marking a notification read", () => {
  it('a failed mark-read does not roll back a refetch that already shows the notification read (spec/social/moderation.md, "Story: In-app notifications and Social-mode presentation filtering")', async () => {
    const queue = installDeferredFetchQueue();
    const seeded = decodeNotifications(gameEraPayload);
    setStoreState({ viewer: viewerWithMode("game"), localUiMode: "game", notifications: seeded.items, unreadNotifications: 2 });

    const marking = markNotificationRead("notif-follow");
    const refetch = loadNotifications();
    queue.resolveOldest("GET /api/notifications", jsonResponse({
      notifications: [
        { id: "notif-market", kind: "market_resolved", title: "Market resolved", read: false, createdAt: Date.now() - 30_000 },
        { id: "notif-follow", kind: "follow", actorHandle: "bob", actorName: "Bob", title: "Bob followed you", read: true, createdAt: Date.now() - 60_000 },
      ],
      unreadCount: 1,
    }));
    await refetch;
    await flushMicrotasks();

    queue.resolveOldest("POST /api/notifications/read", failureResponse());
    await marking;
    await flushMicrotasks();

    expect(getStoreSnapshot().notifications.find((n) => n.item.id === "notif-follow")?.item.read).toBe(true);
    expect(getStoreSnapshot().unreadNotifications).toBe(1);
  });

  it('a failed mark-read still rolls back when no refetch landed (spec/social/moderation.md, "Story: In-app notifications and Social-mode presentation filtering")', async () => {
    const queue = installDeferredFetchQueue();
    const seeded = decodeNotifications(gameEraPayload);
    setStoreState({ viewer: viewerWithMode("game"), localUiMode: "game", notifications: seeded.items, unreadNotifications: 2 });

    const marking = markNotificationRead("notif-follow");
    queue.resolveOldest("POST /api/notifications/read", failureResponse());
    await marking;
    await flushMicrotasks();

    expect(getStoreSnapshot().notifications.find((n) => n.item.id === "notif-follow")?.item.read).toBe(false);
    expect(getStoreSnapshot().unreadNotifications).toBe(2);
  });
});
