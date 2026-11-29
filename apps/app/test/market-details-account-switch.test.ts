// spec/social/moderation.md, "Story: Block, mute, follow, and report users or posts"
import { afterEach, describe, expect, it, vi } from "vitest";
import { hydrateAuth } from "../src/web/store-auth.ts";
import { getStoreSnapshot, setStoreState } from "../src/web/store-core.ts";
import { loadMarketDetails } from "../src/web/store-world.ts";
import { installDeferredFetchQueue, jsonResponse } from "./deferred-fetch.ts";
import { aliceViewer, bobPostRaw, erinPostRaw } from "./moderation-fixtures.ts";

async function settle(): Promise<void> {
  for (let i = 0; i < 40; i += 1) {
    await Promise.resolve();
  }
}

const HISTORY_KEY = "GET /api/markets/predictions/mkt-1/history?range=1D&limit=200";
const TRADES_KEY = "GET /api/markets/predictions/mkt-1/trades?limit=40";
const SOCIAL_KEY = "GET /api/feed?marketId=mkt-1&limit=20";

function seedTerminal(): void {
  setStoreState({
    viewer: aliceViewer,
    route: "Markets",
    walletView: false,
    marketsViewMode: "terminal",
    selectedMarketKind: "prediction",
    selectedMarketId: "mkt-1",
    marketTimeRange: "1D",
    marketSocialPosts: [],
    marketHistory: [],
    marketTrades: [],
    predictions: [],
    perps: [],
    positions: [],
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("market details load in flight when the account session ends", () => {
  it('a market details load in flight at an account switch does not write the previous viewer social posts (spec/social/moderation.md, "Story: Block, mute, follow, and report users or posts")', async () => {
    const queue = installDeferredFetchQueue();
    seedTerminal();
    const load = loadMarketDetails("prediction", "mkt-1");
    await settle();
    const switching = hydrateAuth();
    queue.resolveOldest("GET /api/auth/me", jsonResponse({
      authenticated: true,
      viewer: { ...aliceViewer, accountId: "erin", handle: "erin", displayName: "Erin Fox" },
      acceptedCountries: ["+1"],
      publicAppUrl: "https://feed.fun",
    }));
    await settle();
    expect(getStoreSnapshot().viewer?.accountId).toBe("erin");
    queue.resolveOldest(HISTORY_KEY, jsonResponse([]));
    queue.resolveOldest(TRADES_KEY, jsonResponse([]));
    queue.resolveOldest(SOCIAL_KEY, jsonResponse({
      items: [{ ...bobPostRaw, likedByViewer: true, likeCount: 7 }],
      nextCursor: null,
    }));
    await load;
    const afterStale = getStoreSnapshot();
    expect(afterStale.marketSocialPosts).toEqual([]);
    expect(afterStale.marketHistoryLoading).toBe(false);
    expect(afterStale.marketTradesLoading).toBe(false);
    queue.resolveOldest("GET /api/markets", jsonResponse({
      predictions: [{ id: "mkt-1", question: "Will mkt-1 happen?", yesPriceBps: 5000, noPriceBps: 5000, status: "open" }],
      perps: [],
    }));
    await settle();
    queue.resolveOldest(HISTORY_KEY, jsonResponse([]));
    queue.resolveOldest(TRADES_KEY, jsonResponse([]));
    queue.resolveOldest(SOCIAL_KEY, jsonResponse({ items: [erinPostRaw], nextCursor: null }));
    queue.resolveOldest("GET /api/feed?tab=latest", jsonResponse({ items: [], nextCursor: null }));
    queue.resolveOldest("GET /api/trending", jsonResponse({ trending: [] }));
    queue.resolveOldest("GET /api/articles?limit=10", jsonResponse({ articles: [] }));
    queue.resolveOldest("GET /api/notifications", jsonResponse({ notifications: [], unreadCount: 0 }));
    queue.resolveOldest("GET /api/chats", jsonResponse({ chats: [] }));
    queue.resolveOldest("GET /api/chats/invites", jsonResponse({ invites: [] }));
    await settle();
    await switching;
    const s = getStoreSnapshot();
    expect(s.viewer?.accountId).toBe("erin");
    expect(s.marketSocialPosts.map((p) => p.card.id)).toEqual(["erin-post"]);
  });
});
