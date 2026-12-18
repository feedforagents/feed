// spec/markets/prediction.md, "Story: Open and trade a prediction market"
import { afterEach, describe, expect, it, vi } from "vitest";
import { reconnectRealtime } from "../src/web/store.ts";
import { eventSources, installStubEventSource } from "./app-test-helpers.tsx";
import { getStoreSnapshot, setStoreState } from "../src/web/store-core.ts";
import { loadMarkets } from "../src/web/store-world.ts";
import { installFetch, marketsResponse, unexpectedResponse } from "./deferred-fetch.ts";

let marketsStatus = 200;
let sseClock = Date.now();

function installMarketsFetch(): void {
  marketsStatus = 200;
  installFetch((url, method) =>
    method === "GET" && url.pathname === "/api/markets"
      ? Promise.resolve(marketsResponse(marketsStatus))
      : unexpectedResponse(url, method));
}

function seedMarkets(): void {
  setStoreState({
    route: "Markets",
    marketsViewMode: "dashboard",
    predictions: [],
    perps: [],
    positions: [],
    marketsLoading: false,
    errorMessage: null,
    toasts: [],
  });
}

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("markets load failure", () => {
  it('surfaces a failed markets load instead of an empty dashboard (spec/markets/prediction.md, "Story: Open and trade a prediction market")', async () => {
    seedMarkets();
    installMarketsFetch();
    marketsStatus = 500;
    await loadMarkets();
    const s = getStoreSnapshot();
    expect(s.marketsLoading).toBe(false);
    expect(s.errorMessage).toBe("Markets unavailable");
  });

  it('keeps the loaded markets and surfaces the failure when a refresh fails (spec/markets/prediction.md, "Story: Open and trade a prediction market")', async () => {
    seedMarkets();
    installMarketsFetch();
    await loadMarkets();
    expect(getStoreSnapshot().positions.map((p) => p.marketId)).toEqual(["pred-a"]);
    marketsStatus = 500;
    await loadMarkets();
    const s = getStoreSnapshot();
    expect(s.positions.map((p) => p.marketId)).toEqual(["pred-a"]);
    expect(s.errorMessage).toBe("Markets unavailable");
  });

  it.each([
    { route: "Home", mode: "game", eventType: "market.resolved", status: 200, loads: 1 },
    { route: "Leaderboard", mode: "game", eventType: "market.resolved", status: 200, loads: 1 },
    { route: "Home", mode: "game", eventType: "market.resolved", status: 500, loads: 1 },
    { route: "Home", mode: "social", eventType: "market.resolved", status: 200, loads: 0 },
    { route: "Home", mode: "game", eventType: "market.prediction", status: 200, loads: 0 },
    { route: "Home", mode: "game", eventType: "error", status: 200, loads: 1 },
    { route: "Leaderboard", mode: "game", eventType: "error", status: 200, loads: 1 },
    { route: "Home", mode: "social", eventType: "error", status: 200, loads: 0 },
    { route: "Markets", mode: "game", eventType: "error", status: 200, loads: 1 },
  ] as const)('reloads the right rail markets quietly on SSE $eventType on $route in $mode mode (status $status) (spec/markets/prediction.md, "Story: Open and trade a prediction market")', async ({ route, mode, eventType, status, loads }) => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime((sseClock += 60_000));
    installStubEventSource();
    let marketLoads = 0;
    installFetch((url, method) => {
      if (method === "GET" && url.pathname === "/api/markets") {
        marketLoads += 1;
        return Promise.resolve(marketsResponse(status));
      }
      return unexpectedResponse(url, method);
    });
    seedMarkets();
    setStoreState({ route, viewer: null, localUiMode: mode });
    reconnectRealtime();
    eventSources.at(-1)?.dispatchEvent(new MessageEvent(eventType, { data: JSON.stringify({ type: eventType, marketId: "pred-a" }) }));
    await vi.waitFor(() => expect(marketLoads).toBe(loads));
    await vi.waitFor(() => expect(getStoreSnapshot().marketsLoading).toBe(false));
    await Promise.resolve();
    const s = getStoreSnapshot();
    expect(marketLoads).toBe(loads);
    expect(s.positions.map((p) => p.marketId)).toEqual(loads === 1 && status === 200 ? ["pred-a"] : []);
    expect(s.errorMessage).not.toBe("Markets unavailable");
  });

  it('marks the dashboard load as failed when the first markets load fails (spec/markets/prediction.md, "Story: Open and trade a prediction market")', async () => {
    seedMarkets();
    installMarketsFetch();
    marketsStatus = 500;
    await loadMarkets();
    const s = getStoreSnapshot();
    expect(s.marketsLoading).toBe(false);
    expect(s.marketsLoadFailed).toBe(true);
    marketsStatus = 200;
    await loadMarkets();
    expect(getStoreSnapshot().marketsLoadFailed).toBe(false);
  });

  it('does not mark the dashboard load as failed when a refresh fails over loaded markets (spec/markets/prediction.md, "Story: Open and trade a prediction market")', async () => {
    seedMarkets();
    installMarketsFetch();
    await loadMarkets();
    expect(getStoreSnapshot().marketsLoadFailed).toBe(false);
    marketsStatus = 500;
    await loadMarkets();
    expect(getStoreSnapshot().marketsLoadFailed).toBe(false);
  });

  it('loads markets without an error notice when the load succeeds (spec/markets/prediction.md, "Story: Open and trade a prediction market")', async () => {
    seedMarkets();
    installMarketsFetch();
    await loadMarkets();
    const s = getStoreSnapshot();
    expect(s.marketsLoading).toBe(false);
    expect(s.errorMessage).toBeNull();
    expect(s.positions.map((p) => p.marketId)).toEqual(["pred-a"]);
  });
});
