// spec/markets/prediction.md, "Story: Open and trade a prediction market"
import { afterEach, describe, expect, it, vi } from "vitest";
import { getStoreSnapshot, setStoreState } from "../src/web/store-core.ts";
import { navigate } from "../src/web/store.ts";
import { loadMarketDetails, setMarketTimeRange } from "../src/web/store-world.ts";
import { installDeferredFetch, installDeferredFetchQueue, jsonResponse } from "./deferred-fetch.ts";
import { decodedPost, postRaw, resetWorldFeedStore, stubFetchUrl } from "./moderation-fixtures.ts";

type PartStatuses = {
  readonly history: number;
  readonly trades: number;
  readonly social: number;
};

function stubMarketParts(statuses: PartStatuses) {
  stubFetchUrl((url) => {
    const path = new URL(url, "https://feed.fun").pathname;
    if (path === "/api/markets") {
      return Promise.resolve(
        jsonResponse({
          predictions: [{ id: "mkt-2", question: "Will mkt-2 happen?", yesPriceBps: 5000, noPriceBps: 5000, status: "open" }],
          perps: [],
          positions: [],
        }),
      );
    }
    if (path === "/api/world/status") return Promise.resolve(jsonResponse({}));
    if (path.endsWith("/history")) {
      return Promise.resolve(
        statuses.history === 200
          ? jsonResponse([])
          : jsonResponse({ message: "market history unavailable" }, statuses.history),
      );
    }
    if (path.endsWith("/trades")) {
      return Promise.resolve(
        statuses.trades === 200
          ? jsonResponse([])
          : jsonResponse({ message: "market trades unavailable" }, statuses.trades),
      );
    }
    if (path === "/api/feed") {
      return Promise.resolve(
        statuses.social === 200
          ? jsonResponse({ items: [], nextCursor: null })
          : jsonResponse({ message: "market posts unavailable" }, statuses.social),
      );
    }
    return Promise.resolve(jsonResponse({ message: `unexpected ${url}` }, 500));
  });
}

function seedMarketDetails() {
  resetWorldFeedStore({
    route: "Markets",
    selectedMarketKind: "prediction",
    selectedMarketId: "mkt-1",
    marketHistory: [],
    marketTrades: [],
    marketSocialPosts: [],
  });
  setStoreState({ errorMessage: null, toasts: [] });
}

async function loadWith(statuses: PartStatuses) {
  seedMarketDetails();
  stubMarketParts(statuses);
  await loadMarketDetails("prediction", "mkt-1");
  return getStoreSnapshot();
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("market details load failure", () => {
  it("surfaces a failed history load instead of a silently empty chart", async () => {
    const s = await loadWith({ history: 500, trades: 200, social: 200 });
    expect(s.marketHistoryLoading).toBe(false);
    expect(s.marketTradesLoading).toBe(false);
    expect(s.errorMessage).toBe("market history unavailable");
    expect(s.toasts.some((t) => t.tone === "destructive" && t.message === "market history unavailable")).toBe(true);
  });

  it("surfaces a failed trades load when the history load succeeds", async () => {
    const s = await loadWith({ history: 200, trades: 500, social: 200 });
    expect(s.errorMessage).toBe("market trades unavailable");
  });

  it("surfaces a failed social posts load when history and trades succeed", async () => {
    const s = await loadWith({ history: 200, trades: 200, social: 500 });
    expect(s.errorMessage).toBe("market posts unavailable");
  });

  it("loads every part on success without an error notice", async () => {
    const s = await loadWith({ history: 200, trades: 200, social: 200 });
    expect(s.marketHistory).toEqual([]);
    expect(s.marketTrades).toEqual([]);
    expect(s.errorMessage).toBeNull();
  });
});

const seededHistory = [
  { id: "pt-1", recordedAt: 1_700_000_000_000, priceCents: 57, yesPriceBps: 5700, markPriceCents: null, volumeCents: 100 },
];
const seededTrades = [
  {
    id: "trade-1",
    displayName: "Ada",
    handle: "ada",
    actionLabel: "BUY YES",
    tone: "ok" as const,
    amountPts: 10,
    priceLabel: "57%",
    timeAgoLabel: "1m",
  },
];

function seedLoadedMarketDetails() {
  resetWorldFeedStore({
    route: "Markets",
    marketsViewMode: "terminal",
    selectedMarketKind: "prediction",
    selectedMarketId: "mkt-1",
    marketTimeRange: "1D",
    marketHistory: seededHistory,
    marketTrades: seededTrades,
    marketSocialPosts: [decodedPost(postRaw({ id: "post-1" }))],
  });
  setStoreState({ errorMessage: null, toasts: [] });
}

function expectClearedWeekChartWithLoadedMarketDetails() {
  const s = getStoreSnapshot();
  expect({
    range: s.marketTimeRange,
    history: s.marketHistory,
    trades: s.marketTrades,
    socialPosts: s.marketSocialPosts.map((p) => p.card.id),
  }).toEqual({ range: "1W", history: [], trades: seededTrades, socialPosts: ["post-1"] });
}

describe("market details reload failure", () => {
  it("keeps the trades and discussion already on screen when a reload fails to refetch them", async () => {
    seedLoadedMarketDetails();
    stubMarketParts({ history: 200, trades: 500, social: 500 });
    await loadMarketDetails("prediction", "mkt-1");
    const s = getStoreSnapshot();
    expect(s.marketTrades).toEqual(seededTrades);
    expect(s.marketSocialPosts.map((p) => p.card.id)).toEqual(["post-1"]);
    expect(s.errorMessage).toBe("market trades unavailable");
  });

  it("keeps the chart history already on screen when a same-range reload fails", async () => {
    seedLoadedMarketDetails();
    stubMarketParts({ history: 500, trades: 200, social: 200 });
    await loadMarketDetails("prediction", "mkt-1");
    expect(getStoreSnapshot().marketHistory).toEqual(seededHistory);
  });

  it("does not show the previous market's details when a market opened by URL fails to load", async () => {
    seedLoadedMarketDetails();
    stubMarketParts({ history: 500, trades: 500, social: 500 });
    await navigate("/markets/predictions/mkt-2");
    await vi.waitFor(() => {
      expect(getStoreSnapshot().marketHistoryLoading).toBe(false);
      expect(getStoreSnapshot().marketTradesLoading).toBe(false);
    });
    const s = getStoreSnapshot();
    expect(s.selectedMarketId).toBe("mkt-2");
    expect(s.marketHistory).toEqual([]);
    expect(s.marketTrades).toEqual([]);
    expect(s.marketSocialPosts).toEqual([]);
    expect(s.errorMessage).toBe("market history unavailable");
  });

  it("clears only the chart history when the range changes and its refetch fails", async () => {
    seedLoadedMarketDetails();
    stubMarketParts({ history: 500, trades: 500, social: 500 });
    await setMarketTimeRange("1W");
    expectClearedWeekChartWithLoadedMarketDetails();
  });

  it("keeps the new range clear when a background refresh supersedes its failed load", async () => {
    seedLoadedMarketDetails();
    const queue = installDeferredFetchQueue();
    const paths = [
      "GET /api/markets/predictions/mkt-1/history?range=1W&limit=200",
      "GET /api/markets/predictions/mkt-1/trades?limit=40",
      "GET /api/feed?marketId=mkt-1&limit=20",
    ];

    const changingRange = setMarketTimeRange("1W");
    const refreshingMarket = loadMarketDetails("prediction", "mkt-1");
    for (const path of paths) queue.resolveNewest(path, jsonResponse({ message: "market data unavailable" }, 503));
    await refreshingMarket;
    for (const path of paths) queue.resolveOldest(path, jsonResponse({ message: "market data unavailable" }, 503));
    await changingRange;

    expectClearedWeekChartWithLoadedMarketDetails();
  });
});

describe("market details live refresh", () => {
  it("keeps the loaded chart and trade tape on screen while a same-market refresh is in flight", async () => {
    seedLoadedMarketDetails();
    const pending = installDeferredFetch();
    const refreshing = loadMarketDetails("prediction", "mkt-1");
    const during = getStoreSnapshot();
    expect({ chartLoading: during.marketHistoryLoading, tradesLoading: during.marketTradesLoading }).toEqual({
      chartLoading: false,
      tradesLoading: false,
    });
    await vi.waitFor(() => expect(pending.size).toBe(3));
    for (const deferred of pending.values()) deferred.resolve(jsonResponse([]));
    await refreshing;
  });

  it("still shows the chart loading state when the range changes", async () => {
    seedLoadedMarketDetails();
    const pending = installDeferredFetch();
    const changingRange = setMarketTimeRange("1W");
    const during = getStoreSnapshot();
    expect({ chartLoading: during.marketHistoryLoading, history: during.marketHistory }).toEqual({
      chartLoading: true,
      history: [],
    });
    await vi.waitFor(() => expect(pending.size).toBe(3));
    for (const deferred of pending.values()) deferred.resolve(jsonResponse([]));
    await changingRange;
  });
});
