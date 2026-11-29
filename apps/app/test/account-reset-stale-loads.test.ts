// spec/app/navigation.md, "Story: Browse public world content without a login wall"
import { afterEach, describe, expect, it, vi } from "vitest";
import { hydrateAuth, logout } from "../src/web/store-auth.ts";
import { getStoreSnapshot, setStoreState } from "../src/web/store-core.ts";
import { loadChats, loadExplore, loadMarkets, loadNotifications, loadPositionsSilent, loadProfileTrades } from "../src/web/store-world.ts";
import { installDeferredFetch, installDeferredFetchQueue, jsonResponse, marketsResponse } from "./deferred-fetch.ts";
import { aliceViewer, makeProfileBundle } from "./moderation-fixtures.ts";

type Pending = ReturnType<typeof installDeferredFetch>;

async function settle(): Promise<void> {
  for (let i = 0; i < 30; i += 1) {
    await Promise.resolve();
  }
}

function resolveRest(pending: Pending, body: unknown): void {
  for (const deferred of pending.values()) deferred.resolve(jsonResponse(body));
  pending.clear();
}

async function signOutWhileLoading(route: "Home" | "Explore", start: () => Promise<void>, held: string): Promise<void> {
  const pending = installDeferredFetch();
  setStoreState({ viewer: aliceViewer, route, positions: [], perps: [] });
  const load = start();
  await settle();
  const signingOut = logout();
  pending.get("POST /api/auth/logout")?.resolve(jsonResponse({}));
  await settle();
  pending.get(held)?.resolve(marketsResponse(200));
  pending.delete(held);
  resolveRest(pending, { items: [], nextCursor: null });
  await Promise.all([load, signingOut]);
}

async function expectNoPositionsForSignedOutVisitor(): Promise<void> {
  expect(getStoreSnapshot().viewer).toBeNull();
  expect(getStoreSnapshot().positions).toEqual([]);
  const pending = installDeferredFetch();
  const anonymousLoad = loadMarkets();
  pending.get("GET /api/markets")?.resolve(jsonResponse({ predictions: [], perps: [] }));
  await anonymousLoad;
  expect(getStoreSnapshot().positions).toEqual([]);
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("loads in flight when the account session ends", () => {
  it('a silent positions load in flight at sign-out does not write the signed-out account positions (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async () => {
    await signOutWhileLoading("Home", loadPositionsSilent, "GET /api/markets");
    await expectNoPositionsForSignedOutVisitor();
  });

  it('a markets load in flight at sign-out is replaced by a signed-out markets load (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async () => {
    const queue = installDeferredFetchQueue();
    setStoreState({ viewer: aliceViewer, route: "Home", positions: [], predictions: [], perps: [] });
    const load = loadMarkets();
    const signingOut = logout();
    queue.resolveOldest("POST /api/auth/logout", jsonResponse({}));
    await settle();
    queue.resolveOldest("GET /api/markets", marketsResponse(200));
    queue.resolveOldest("GET /api/feed?tab=latest&mode=game", jsonResponse({ items: [], nextCursor: null }));
    await Promise.all([load, signingOut]);
    expect(getStoreSnapshot().positions).toEqual([]);
    expect(getStoreSnapshot().marketsLoading).toBe(true);
    queue.resolveOldest("GET /api/markets", jsonResponse({ predictions: [{ id: "pred-a", question: "Will pred-a happen?", yesPriceBps: 5000, noPriceBps: 5000, status: "open" }], perps: [] }));
    await settle();
    const s = getStoreSnapshot();
    expect(s.viewer).toBeNull();
    expect(s.positions).toEqual([]);
    expect(s.predictions.map((m) => m.card.id)).toEqual(["pred-a"]);
    expect(s.marketsLoading).toBe(false);
  });

  it('an Explore load with markets in flight at sign-out does not write the signed-out account positions (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async () => {
    await signOutWhileLoading("Explore", () => loadExplore(""), "GET /api/markets");
    await expectNoPositionsForSignedOutVisitor();
  });

  it('a profile Trades load in flight at an account switch does not show the previous viewer trades (spec/social/moderation.md, "Story: Block, mute, follow, and report users or posts")', async () => {
    const pending = installDeferredFetch();
    setStoreState({
      viewer: aliceViewer,
      route: "Profile",
      profileHandle: "bob",
      profileBundle: makeProfileBundle("bob", "Bob Trader", 0, 0, false),
      profileTrades: [],
    });
    const tradesLoad = loadProfileTrades("bob");
    const switching = hydrateAuth();
    pending.get("GET /api/auth/me")?.resolve(jsonResponse({
      authenticated: true,
      viewer: { ...aliceViewer, accountId: "erin", handle: "erin", displayName: "Erin Fox" },
      acceptedCountries: ["+1"],
      publicAppUrl: "https://feed.fun",
    }));
    await settle();
    expect(getStoreSnapshot().viewer?.accountId).toBe("erin");
    pending.get("GET /api/users/bob/trades?limit=50")?.resolve(jsonResponse({
      trades: [{
        id: "bob-trade-1",
        marketKind: "prediction",
        side: "buy_yes",
        traderId: "bob",
        traderHandle: "bob",
        traderDisplayName: "Bob Trader",
        notionalCents: 200,
        priceCents: 50,
        sharesOrSize: 400,
        createdAt: Date.now() - 1000,
      }],
    }));
    pending.delete("GET /api/users/bob/trades?limit=50");
    const bobForErin = { ...makeProfileBundle("bob", "Bob Trader", 0, 0, false), viewerBlockedBy: true };
    pending.get("GET /api/users/bob")?.resolve(jsonResponse(bobForErin));
    pending.delete("GET /api/users/bob");
    resolveRest(pending, { items: [], nextCursor: null });
    await Promise.all([tradesLoad, switching]);
    const s = getStoreSnapshot();
    expect(s.profileHandle).toBe("bob");
    expect(s.profileTrades).toEqual([]);
    expect(s.profileTradesLoading).toBe(false);
  });

  it('a notifications load in flight at sign-out does not write the signed-out account notifications (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async () => {
    const pending = installDeferredFetch();
    setStoreState({ viewer: aliceViewer, route: "Notifications", notifications: [], unreadNotifications: 0 });
    const load = loadNotifications();
    await settle();
    const signingOut = logout();
    pending.get("POST /api/auth/logout")?.resolve(jsonResponse({}));
    await settle();
    pending.get("GET /api/notifications")?.resolve(jsonResponse({
      notifications: [
        { id: "alice-notif-1", kind: "follow", actorHandle: "bob", actorName: "Bob", title: "Bob followed you", read: false, createdAt: Date.now() - 60_000 },
      ],
      unreadCount: 1,
    }));
    pending.delete("GET /api/notifications");
    resolveRest(pending, { items: [], nextCursor: null });
    await Promise.all([load, signingOut]);
    const s = getStoreSnapshot();
    expect(s.viewer).toBeNull();
    expect(s.notifications).toEqual([]);
    expect(s.unreadNotifications).toBe(0);
    expect(s.notificationsLoading).toBe(false);
  });

  it('a chats load in flight at sign-out does not write the signed-out account chats (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async () => {
    const pending = installDeferredFetch();
    setStoreState({ viewer: aliceViewer, route: "Chats", chats: [], selectedChatId: null, chatMessages: [] });
    const load = loadChats();
    await settle();
    const signingOut = logout();
    pending.get("POST /api/auth/logout")?.resolve(jsonResponse({}));
    await settle();
    pending.get("GET /api/chats/invites")?.resolve(jsonResponse({ invites: [] }));
    pending.get("GET /api/chats")?.resolve(jsonResponse({
      chats: [{
        id: "chat-1",
        kind: "direct",
        title: "Bob",
        unreadCount: 1,
        members: [
          { memberId: "alice", memberKind: "user", handle: "alice", displayName: "Alice Player", avatarUrl: null, role: "member" },
          { memberId: "bob", memberKind: "user", handle: "bob", displayName: "Bob", avatarUrl: null, role: "member" },
        ],
      }],
    }));
    pending.delete("GET /api/chats/invites");
    pending.delete("GET /api/chats");
    await settle();
    resolveRest(pending, { items: [], nextCursor: null, messages: [] });
    await Promise.all([load, signingOut]);
    const s = getStoreSnapshot();
    expect(s.viewer).toBeNull();
    expect(s.chats).toEqual([]);
    expect(s.selectedChatId).toBeNull();
    expect(s.chatMessages).toEqual([]);
    expect(s.chatsLoading).toBe(false);
  });
});
