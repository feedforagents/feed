// spec/app/navigation.md, "Story: Browse public world content without a login wall"
import { afterEach, describe, expect, it, vi } from "vitest";
import { hydrateAuth, logout } from "../src/web/store-auth.ts";
import { getStoreSnapshot, setStoreState } from "../src/web/store-core.ts";
import { loadClosedPositions, loadEconomy, loadExplore, loadMarkets, loadPositionsSilent, loadProfileTrades } from "../src/web/store-world.ts";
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
});
