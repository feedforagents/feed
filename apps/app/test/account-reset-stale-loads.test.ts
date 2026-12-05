// spec/app/navigation.md, "Story: Browse public world content without a login wall"
import { afterEach, describe, expect, it, vi } from "vitest";
import { hydrateAuth, loadAdminReports, loadAdminStatus, logout } from "../src/web/store-auth.ts";
import { getStoreSnapshot, setStoreState } from "../src/web/store-core.ts";
import { loadChats, loadClosedPositions, loadEconomy, loadExplore, jumpToMyLeaderboardRank, loadMarkets, loadNotifications, loadPositionsSilent, loadProfileTrades, markAllNotificationsRead, markNotificationRead, resetAccountLoads } from "../src/web/store-world.ts";
import { decodeNotifications } from "../src/web/types.ts";
import { installDeferredFetch, installDeferredFetchQueue, jsonResponse, marketsResponse } from "./deferred-fetch.ts";
import { adminViewer } from "./admin-fixtures.ts";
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

const aliceNotification = {
  id: "alice-notif-1",
  kind: "follow",
  actorHandle: "bob",
  actorName: "Bob",
  title: "Bob followed you",
  read: false,
  createdAt: Date.now() - 60_000,
};

function aliceNotificationsPayload(): unknown {
  return { notifications: [aliceNotification], unreadCount: 1 };
}

function aliceNotificationsStalePayload(): unknown {
  return {
    notifications: [
      { id: "alice-notif-2", kind: "follow", actorHandle: "carol", actorName: "Carol", title: "Carol followed you", read: false, createdAt: Date.now() - 10_000 },
      aliceNotification,
    ],
    unreadCount: 2,
  };
}

function seedAliceNotifications(): void {
  const seeded = decodeNotifications(aliceNotificationsPayload());
  setStoreState({ viewer: aliceViewer, route: "Notifications", notifications: seeded.items, unreadNotifications: 1 });
}

async function expectNoNotificationsForSignedOutVisitor(load: Promise<void>, signingOut: Promise<void>): Promise<void> {
  await Promise.all([load, signingOut]);
  const s = getStoreSnapshot();
  expect(s.viewer).toBeNull();
  expect(s.notifications).toEqual([]);
  expect(s.unreadNotifications).toBe(0);
  expect(s.notificationsLoading).toBe(false);
}

async function markAliceNotificationRead(pending: Pending): Promise<void> {
  const marking = markNotificationRead("alice-notif-1");
  pending.get("POST /api/notifications/read")?.resolve(jsonResponse({ unreadCount: 0 }));
  await marking;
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
    await expectNoNotificationsForSignedOutVisitor(load, signingOut);
  });

  it('a notifications load in flight at sign-out after a mark-read does not write the signed-out account notifications (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async () => {
    const pending = installDeferredFetch();
    seedAliceNotifications();
    const load = loadNotifications();
    await settle();
    await markAliceNotificationRead(pending);
    const signingOut = logout();
    pending.get("POST /api/auth/logout")?.resolve(jsonResponse({}));
    await settle();
    pending.get("GET /api/notifications")?.resolve(jsonResponse(aliceNotificationsStalePayload()));
    pending.delete("GET /api/notifications");
    resolveRest(pending, { items: [], nextCursor: null });
    await expectNoNotificationsForSignedOutVisitor(load, signingOut);
  });

  it('a notifications load in flight at an account switch after a mark-read does not write the previous account notifications (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async () => {
    const pending = installDeferredFetch();
    const bobViewer = { ...aliceViewer, accountId: "bob", handle: "bob", displayName: "Bob" };
    seedAliceNotifications();
    const load = loadNotifications();
    await settle();
    await markAliceNotificationRead(pending);
    setStoreState({ viewer: bobViewer, notifications: [], unreadNotifications: 0, notificationsLoading: false });
    resetAccountLoads();
    pending.get("GET /api/notifications")?.resolve(jsonResponse(aliceNotificationsStalePayload()));
    pending.delete("GET /api/notifications");
    resolveRest(pending, { items: [], nextCursor: null });
    await load;
    const s = getStoreSnapshot();
    expect(s.viewer?.accountId).toBe("bob");
    expect(s.notifications).toEqual([]);
    expect(s.unreadNotifications).toBe(0);
    expect(s.notificationsLoading).toBe(false);
  });

  it.each([
    { account: "the same account", viewer: aliceViewer },
    { account: "a different account", viewer: { ...aliceViewer, accountId: "bob", handle: "bob", displayName: "Bob" } },
  ])('a stale notifications response after signing back into $account leaves the new load in flight (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async ({ viewer }) => {
    const queue = installDeferredFetchQueue();
    seedAliceNotifications();
    const previousLoad = loadNotifications();
    const signingOut = logout();
    queue.resolveOldest("POST /api/auth/logout", jsonResponse({}));
    await settle();
    queue.resolveOldest("GET /api/feed?tab=latest&mode=game", jsonResponse({ items: [], nextCursor: null }));
    await signingOut;
    expect(getStoreSnapshot().viewer).toBeNull();

    const signingIn = hydrateAuth();
    queue.resolveOldest("GET /api/auth/me", jsonResponse({ authenticated: true, viewer }));
    await signingIn;
    const currentLoad = loadNotifications();
    expect(getStoreSnapshot().notificationsLoading).toBe(true);

    queue.resolveOldest("GET /api/notifications", jsonResponse(aliceNotificationsPayload()));
    await previousLoad;
    const mid = getStoreSnapshot();
    expect(mid.viewer?.accountId).toBe(viewer.accountId);
    expect(mid.notifications).toEqual([]);
    expect(mid.unreadNotifications).toBe(0);
    expect(mid.notificationsLoading).toBe(true);

    const currentNotification = { ...aliceNotification, id: "current-session-notification" };
    queue.resolveOldest("GET /api/notifications", jsonResponse({ notifications: [currentNotification], unreadCount: 1 }));
    await currentLoad;
    const s = getStoreSnapshot();
    expect(s.notifications.map((n) => n.item.id)).toEqual([currentNotification.id]);
    expect(s.unreadNotifications).toBe(1);
    expect(s.notificationsLoading).toBe(false);
  });

  it('a stale notifications response after mark-all-read does not leave notifications loading stuck (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async () => {
    const pending = installDeferredFetch();
    seedAliceNotifications();
    const load = loadNotifications();
    await settle();
    const marking = markAllNotificationsRead();
    pending.get("POST /api/notifications/read")?.resolve(jsonResponse({}));
    await marking;
    pending.get("GET /api/notifications")?.resolve(jsonResponse(aliceNotificationsPayload()));
    pending.delete("GET /api/notifications");
    resolveRest(pending, { items: [], nextCursor: null });
    await load;
    const s = getStoreSnapshot();
    expect(s.notifications.map((n) => n.item.id)).toEqual(["alice-notif-1"]);
    expect(s.notifications[0]?.item.read).toBe(true);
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

  it('wallet loads in flight at sign-out do not show the signed-out account balance, ledger or closed positions to the next account (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async () => {
    const pending = installDeferredFetch();
    setStoreState({ viewer: aliceViewer, route: "Markets", walletView: true, economy: null, ledger: [], closedPositions: [] });
    const walletLoads = Promise.all([loadEconomy(), loadClosedPositions()]);
    await settle();
    const signingOut = logout();
    pending.get("POST /api/auth/logout")?.resolve(jsonResponse({}));
    await settle();
    pending.get("GET /api/economy/me")?.resolve(jsonResponse({
      economy: { accountId: "alice-account", balanceCents: 12_345, equityCents: 14_845, netProfitCents: 4_845 },
      ledger: [{ id: "alice-ledger-1", kind: "trade", deltaCents: -500, balanceAfterCents: 12_345, createdAt: 1_700_000_000_000 }],
    }));
    pending.get("GET /api/markets/positions/closed?limit=50")?.resolve(jsonResponse({
      predictionPositions: [{ marketId: "pred-a", question: "Will pred-a happen?", side: "yes", costBasisCents: 500, payoutCents: 1_000, settledAt: 1_700_000_000_000 }],
      perpPositions: [],
    }));
    pending.delete("GET /api/economy/me");
    pending.delete("GET /api/markets/positions/closed?limit=50");
    resolveRest(pending, { items: [], nextCursor: null });
    await Promise.all([walletLoads, signingOut]);
    expect(getStoreSnapshot().economyLoading).toBe(false);
    expect(getStoreSnapshot().closedPositionsLoading).toBe(false);
    setStoreState({ viewer: { ...aliceViewer, accountId: "erin", handle: "erin" }, route: "Markets", walletView: true });
    const failing = installDeferredFetch();
    const nextLoads = Promise.all([loadEconomy(), loadClosedPositions()]);
    await settle();
    expect(getStoreSnapshot().economy).toBeNull();
    for (const deferred of failing.values()) deferred.resolve(jsonResponse({ message: "wallet unavailable" }, 503));
    await nextLoads;
    const s = getStoreSnapshot();
    expect({ economy: s.economy, ledger: s.ledger, closedPositions: s.closedPositions }).toEqual({ economy: null, ledger: [], closedPositions: [] });
  });

  it('an admin load in flight at sign-out does not repopulate admin state for the signed-out visitor (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async () => {
    const pending = installDeferredFetch();
    setStoreState({ viewer: adminViewer, adminStatus: null, adminLoading: false });
    const load = loadAdminStatus();
    await settle();
    const signingOut = logout();
    pending.get("POST /api/auth/logout")?.resolve(jsonResponse({}));
    await settle();
    pending.get("GET /api/admin/status")?.resolve(jsonResponse({ manualHolds: [{ id: "market-1", question: "Will it rain?" }] }));
    pending.delete("GET /api/admin/status");
    resolveRest(pending, { items: [], nextCursor: null });
    await Promise.all([load, signingOut]);
    const s = getStoreSnapshot();
    expect(s.viewer).toBeNull();
    expect(s.adminStatus).toBeNull();
    expect(s.adminLoading).toBe(false);
  });

  it('an admin tab load in flight at sign-out does not repopulate admin reports for the signed-out visitor (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async () => {
    const pending = installDeferredFetch();
    setStoreState({ viewer: adminViewer, adminReports: [], adminTabLoading: false });
    const load = loadAdminReports("open");
    await settle();
    const signingOut = logout();
    pending.get("POST /api/auth/logout")?.resolve(jsonResponse({}));
    await settle();
    pending.get("GET /api/admin/reports?status=open&limit=50")?.resolve(jsonResponse([{ id: "report-1", reporterHandle: "alice", targetKind: "post", targetId: "post-9", reason: "spam", status: "open" }]));
    pending.delete("GET /api/admin/reports?status=open&limit=50");
    resolveRest(pending, { items: [], nextCursor: null });
    await Promise.all([load, signingOut]);
    const s = getStoreSnapshot();
    expect(s.viewer).toBeNull();
    expect(s.adminReports).toEqual([]);
    expect(s.adminTabLoading).toBe(false);
    });

    it('a leaderboard rank jump in flight at sign-out does not write the rank for the signed-out visitor (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async () => {
    const pending = installDeferredFetch();
    setStoreState({ viewer: aliceViewer, leaderboardAudience: "traders", leaderboardTimeframe: "ALL", leaderboardMetric: "net_profit", leaderboardCurrentUser: null });
    const load = jumpToMyLeaderboardRank();
    await settle();
    const signingOut = logout();
    pending.get("POST /api/auth/logout")?.resolve(jsonResponse({}));
    await settle();
    pending.get("GET /api/leaderboard/me?metric=net_profit&pageSize=25")?.resolve(jsonResponse({ rank: 7, page: 1, totalCount: 60, totalPages: 3, entry: { rank: 7, accountId: "alice", handle: "alice", displayName: "Alice Player", netProfitCents: 500, balanceCents: 10500, positionValueCents: 0, equityCents: 10500, startingGrantCents: 10000 } }));
    pending.delete("GET /api/leaderboard/me?metric=net_profit&pageSize=25");
    resolveRest(pending, { items: [], nextCursor: null });
    await Promise.all([load, signingOut]);
    const s = getStoreSnapshot();
    expect(s.viewer).toBeNull();
    expect(s.leaderboardCurrentUser).toBeNull();
  });
});
