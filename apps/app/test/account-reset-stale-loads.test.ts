// spec/app/navigation.md, "Story: Browse public world content without a login wall"
import { afterEach, describe, expect, it, vi } from "vitest";
import { hydrateAuth, logout } from "../src/web/store-auth.ts";
import { getStoreSnapshot, setStoreState } from "../src/web/store-core.ts";
import { loadExplore, loadMarkets, loadPositionsSilent, loadProfileTrades, openThread } from "../src/web/store-world.ts";
import { installDeferredFetch, installDeferredFetchQueue, jsonResponse, marketsResponse } from "./deferred-fetch.ts";
import { aliceViewer, makeProfileBundle, postRaw } from "./moderation-fixtures.ts";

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

  it('a thread load in flight at sign-out does not install the signed-out account thread (spec/social/moderation.md, "Story: Block, mute, follow, and report users or posts")', async () => {
    const queue = installDeferredFetchQueue();
    setStoreState({
      viewer: aliceViewer,
      route: "PostDetail",
      activeThread: null,
      activePostId: null,
      threadLoading: false,
      threadLoadFailed: false,
      errorMessage: null,
      statusMessage: null,
      toasts: [],
    });
    const load = openThread("post-1", "newest");
    await settle();
    const signingOut = logout();
    queue.resolveOldest("POST /api/auth/logout", jsonResponse({}));
    await settle();
    queue.resolveOldest("GET /api/feed?tab=latest&mode=game", jsonResponse({ items: [], nextCursor: null }));
    await signingOut;
    await settle();
    expect(getStoreSnapshot().viewer).toBeNull();
    queue.resolveOldest("GET /api/posts/post-1?sort=newest", jsonResponse({
      post: postRaw({ id: "post-1", likedByViewer: true }),
      parentPost: null,
      ancestors: [],
      replies: [],
    }));
    await load;
    await settle();
    const s = getStoreSnapshot();
    expect(s.activeThread).toBeNull();
    expect(s.activePostId).toBeNull();
    expect(s.threadLoading).toBe(false);
    expect(s.statusMessage).toBe("Signed out.");
    expect(s.errorMessage).toBeNull();
  });

  it('a thread load failure in flight at sign-out does not write the signed-out account error (spec/social/moderation.md, "Story: Block, mute, follow, and report users or posts")', async () => {
    const queue = installDeferredFetchQueue();
    setStoreState({
      viewer: aliceViewer,
      route: "PostDetail",
      activeThread: null,
      activePostId: null,
      threadLoading: false,
      threadLoadFailed: false,
      errorMessage: null,
      statusMessage: null,
      toasts: [],
    });
    const load = openThread("post-1", "newest");
    await settle();
    const signingOut = logout();
    queue.resolveOldest("POST /api/auth/logout", jsonResponse({}));
    await settle();
    queue.resolveOldest("GET /api/feed?tab=latest&mode=game", jsonResponse({ items: [], nextCursor: null }));
    await signingOut;
    await settle();
    expect(getStoreSnapshot().viewer).toBeNull();
    queue.resolveOldest("GET /api/posts/post-1?sort=newest", jsonResponse({ message: "Thread unavailable" }, 500));
    await load;
    await settle();
    const s = getStoreSnapshot();
    expect(s.activeThread).toBeNull();
    expect(s.threadLoading).toBe(false);
    expect(s.threadLoadFailed).toBe(false);
    expect(s.errorMessage).toBeNull();
    expect(s.statusMessage).toBe("Signed out.");
  });
});
