// spec/app/navigation.md, "Story: Browse public world content without a login wall"
import { afterEach, describe, expect, it, vi } from "vitest";
import { hydrateAuth, logout } from "../src/web/store-auth.ts";
import { getStoreSnapshot, setStoreState } from "../src/web/store-core.ts";
import { loadExplore, loadMarkets, loadPositionsSilent, loadProfileLikes, loadProfileReplies, loadProfileTrades } from "../src/web/store-world.ts";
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

  async function switchToErinOnBobProfile(pending: Pending): Promise<{ switching: Promise<void> }> {
    const switching = hydrateAuth();
    pending.get("GET /api/auth/me")?.resolve(jsonResponse({
      authenticated: true,
      viewer: { ...aliceViewer, accountId: "erin", handle: "erin", displayName: "Erin Fox" },
      acceptedCountries: ["+1"],
      publicAppUrl: "https://feed.fun",
    }));
    await settle();
    expect(getStoreSnapshot().viewer?.accountId).toBe("erin");
    return { switching };
  }

  function resolveBobForErin(pending: Pending): void {
    pending.get("GET /api/users/bob")?.resolve(jsonResponse({
      profile: { id: "bob", handle: "bob", displayName: "Bob Trader", viewerBlockedBy: true },
      posts: [],
      nextCursor: null,
    }));
    pending.delete("GET /api/users/bob");
  }

  function openBobProfileAsAlice(): void {
    setStoreState({
      viewer: aliceViewer,
      route: "Profile",
      profileHandle: "bob",
      profileBundle: makeProfileBundle("bob", "Bob Trader", 0, 0, false),
      profileReplies: [],
      profileLikes: [],
      errorMessage: null,
      toasts: [],
    });
  }

  it('a profile Replies load in flight at an account switch does not show the previous viewer replies (spec/social/moderation.md, "Story: Block, mute, follow, and report users or posts")', async () => {
    const pending = installDeferredFetch();
    setStoreState({
      viewer: aliceViewer,
      route: "Profile",
      profileHandle: "bob",
      profileBundle: makeProfileBundle("bob", "Bob Trader", 0, 0, false),
      profileReplies: [],
    });
    const repliesLoad = loadProfileReplies("bob");
    const switching = hydrateAuth();
    pending.get("GET /api/auth/me")?.resolve(jsonResponse({
      authenticated: true,
      viewer: { ...aliceViewer, accountId: "erin", handle: "erin", displayName: "Erin Fox" },
      acceptedCountries: ["+1"],
      publicAppUrl: "https://feed.fun",
    }));
    await settle();
    expect(getStoreSnapshot().viewer?.accountId).toBe("erin");
    pending.get("GET /api/posts?authorHandle=bob&filter=replies&limit=40")?.resolve(jsonResponse({
      items: [postRaw({ id: "bob-reply", authorId: "bob", authorHandle: "bob", authorDisplayName: "Bob Trader", replyToPostId: "post-x", likedByViewer: true, likeCount: 1 })],
      nextCursor: null,
    }));
    pending.delete("GET /api/posts?authorHandle=bob&filter=replies&limit=40");
    const bobForErin = { ...makeProfileBundle("bob", "Bob Trader", 0, 0, false), viewerBlockedBy: true };
    pending.get("GET /api/users/bob")?.resolve(jsonResponse(bobForErin));
    pending.delete("GET /api/users/bob");
    resolveRest(pending, { items: [], nextCursor: null });
    await Promise.all([repliesLoad, switching]);
    await Promise.all([repliesLoad, switching]);
    const s = getStoreSnapshot();
    expect(s.viewer?.accountId).toBe("erin");
    expect(s.profileReplies).toEqual([]);
    expect(s.profileRepliesLoading).toBe(false);
  });

  it('a profile Likes load in flight at an account switch does not show the previous viewer likes (spec/social/moderation.md, "Story: Block, mute, follow, and report users or posts")', async () => {
    const pending = installDeferredFetch();
    openBobProfileAsAlice();
    const likesLoad = loadProfileLikes("bob");
    const { switching } = await switchToErinOnBobProfile(pending);
    pending.get("GET /api/users/bob/likes?limit=40")?.resolve(jsonResponse({
      items: [postRaw({ id: "bob-liked", authorId: "carol", authorHandle: "carol", authorDisplayName: "Carol Analyst", likedByViewer: true, likeCount: 1 })],
      nextCursor: null,
    }));
    pending.delete("GET /api/users/bob/likes?limit=40");
    resolveBobForErin(pending);
    resolveRest(pending, { items: [], nextCursor: null });
    await Promise.all([likesLoad, switching]);
    const s = getStoreSnapshot();
    expect(s.viewer?.accountId).toBe("erin");
    expect(s.profileLikes).toEqual([]);
    expect(s.profileLikesLoading).toBe(false);
  });

  it('a profile Replies load failure landing after an account switch does not surface the previous account error (spec/social/moderation.md, "Story: Block, mute, follow, and report users or posts")', async () => {
    const pending = installDeferredFetch();
    openBobProfileAsAlice();
    const repliesLoad = loadProfileReplies("bob");
    const { switching } = await switchToErinOnBobProfile(pending);
    pending.get("GET /api/posts?authorHandle=bob&filter=replies&limit=40")?.resolve(jsonResponse({ message: "Replies unavailable" }, 500));
    pending.delete("GET /api/posts?authorHandle=bob&filter=replies&limit=40");
    resolveBobForErin(pending);
    resolveRest(pending, { items: [], nextCursor: null });
    await Promise.all([repliesLoad, switching]);
    const s = getStoreSnapshot();
    expect(s.viewer?.accountId).toBe("erin");
    expect(s.profileReplies).toEqual([]);
    expect(s.profileRepliesLoading).toBe(false);
    expect(s.profileRepliesLoadFailed).toBe(false);
    expect(s.errorMessage).toBeNull();
  });

  it('a profile Replies load in the same session still shows the replies (spec/social/moderation.md, "Story: Block, mute, follow, and report users or posts")', async () => {
    const pending = installDeferredFetch();
    openBobProfileAsAlice();
    const repliesLoad = loadProfileReplies("bob");
    await settle();
    pending.get("GET /api/posts?authorHandle=bob&filter=replies&limit=40")?.resolve(jsonResponse({
      items: [postRaw({ id: "bob-reply", authorId: "bob", authorHandle: "bob", authorDisplayName: "Bob Trader", replyToPostId: "post-x", likedByViewer: true, likeCount: 1 })],
      nextCursor: null,
    }));
    await repliesLoad;
    const s = getStoreSnapshot();
    expect(s.profileReplies.map((p) => p.card.id)).toEqual(["bob-reply"]);
    expect(s.profileReplies[0]?.card.liked).toBe(true);
    expect(s.profileRepliesLoading).toBe(false);
  });
});
