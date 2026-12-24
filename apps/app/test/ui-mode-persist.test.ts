// spec/app/navigation.md, "Story: Switch between Game mode and Social mode"
import { afterEach, expect, it, vi } from "vitest";

const KEY = "feed:ui-mode";

function stubStorage(value: string | null) {
  const store = new Map<string, string>();
  if (value !== null) store.set(KEY, value);
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => {
      store.set(k, v);
    },
    removeItem: (k: string) => {
      store.delete(k);
    },
  });
  return store;
}

function stubWindow(pathname: string, search: string) {
  const replaceState = vi.fn();
  const pushState = vi.fn();
  vi.stubGlobal("window", {
    location: { pathname, search, origin: "https://feed.local" },
    history: { replaceState, pushState },
    addEventListener: () => {},
  });
  return { replaceState, pushState };
}

function stubEventSource() {
  class StubEventSource extends EventTarget {
    close() {}
  }
  vi.stubGlobal("EventSource", StubEventSource);
}

function stubFetch(authMe: unknown) {
  const json = (body: unknown) => Promise.resolve(Response.json(body));
  const fetchMock: typeof fetch = (input) => {
    const raw = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
    const path = new URL(raw, "https://feed.local").pathname;
    if (path === "/api/auth/me") return json(authMe);
    if (path === "/api/skills/hosts") return json({ hosts: [] });
    return json({});
  };
  vi.stubGlobal("fetch", fetchMock);
}

const GAME_VIEWER = {
  authenticated: true,
  viewer: { accountId: "acc-1", handle: "gamer", uiMode: "game" },
  acceptedCountries: ["+1"],
  publicAppUrl: "https://feed.local",
};

const LOGGED_OUT = {
  authenticated: false,
  viewer: null,
  acceptedCountries: ["+1"],
  publicAppUrl: "https://feed.local",
};

async function bootAndSettle(authMe: unknown) {
  stubEventSource();
  stubFetch(authMe);
  const { bootStore } = await import("../src/web/store.ts");
  const { getStoreSnapshot } = await import("../src/web/store-core.ts");
  bootStore();
  await vi.waitFor(() => {
    expect(getStoreSnapshot().authLoaded).toBe(true);
  });
  for (let i = 0; i < 6; i += 1) {
    await Promise.resolve();
  }
  return getStoreSnapshot();
}

afterEach(() => {
  vi.resetModules();
  vi.unstubAllGlobals();
});

it('logged-out Social mode survives reload (spec/app/navigation.md, "Story: Switch between Game mode and Social mode")', async () => {
  stubStorage("social");
  const { getStoreSnapshot } = await import("../src/web/store-core.ts");
  expect(getStoreSnapshot().localUiMode).toBe("social");
});

it('invalid stored mode falls back to Game (spec/app/navigation.md, "Story: Switch between Game mode and Social mode")', async () => {
  stubStorage("banana");
  const { getStoreSnapshot } = await import("../src/web/store-core.ts");
  expect(getStoreSnapshot().localUiMode).toBe("game");
});

it('Social boot on a shared Markets link starts on Home (spec/app/navigation.md, "Story: Switch between Game mode and Social mode")', async () => {
  stubStorage("social");
  const { replaceState } = stubWindow("/markets", "?ticker=TSLAI");
  const s = await bootAndSettle(LOGGED_OUT);
  expect(s.localUiMode).toBe("social");
  expect(s.route).toBe("Home");
  expect(replaceState).toHaveBeenCalledWith(null, "", "/");
});

it('Signed-in Game boot on a shared Markets link keeps Markets (spec/app/navigation.md, "Story: Switch between Game mode and Social mode")', async () => {
  stubStorage("social");
  const { replaceState } = stubWindow("/markets", "?ticker=TSLAI");
  const s = await bootAndSettle(GAME_VIEWER);
  expect(s.localUiMode).toBe("game");
  expect(s.route).toBe("Markets");
  expect(replaceState).not.toHaveBeenCalled();
});

it.each([
  { route: "Home", eventType: "market.resolved", heldBefore: true, marketsLoads: 1, noticeAfter: false },
  { route: "Home", eventType: "market.prediction", heldBefore: true, marketsLoads: 0, noticeAfter: true },
  { route: "Home", eventType: "market.resolved", heldBefore: false, marketsLoads: 0, noticeAfter: false },
  { route: "Markets", eventType: "market.resolved", heldBefore: true, marketsLoads: 3, noticeAfter: false },
  { route: "Leaderboard", eventType: "market.resolved", heldBefore: true, marketsLoads: 1, noticeAfter: false },
] as const)('Social mode re-reads open positions on $eventType on $route so a settled position drops the at-risk notice (held before: $heldBefore) (spec/app/navigation.md, "Story: Switch between Game mode and Social mode")', async ({ route, eventType, heldBefore, marketsLoads, noticeAfter }) => {
  const { installStubEventSource, eventSources } = await import("./app-test-helpers.tsx");
  const { installFetch, jsonResponse, marketsResponse } = await import("./deferred-fetch.ts");
  const { aliceViewer } = await import("./moderation-fixtures.ts");
  const { reconnectRealtime } = await import("../src/web/store.ts");
  const { getStoreSnapshot, hasAtRiskOpenPositions, setStoreState } = await import("../src/web/store-core.ts");
  const { loadPositionsSilent } = await import("../src/web/store-world.ts");
  const socialViewer = { ...aliceViewer, uiMode: "social" as const };
  installStubEventSource();
  let loads = 0;
  let settled = !heldBefore;
  let holdNext = false;
  let releaseRoute = () => {};
  const routeHold = new Promise<void>((resolve) => {
    releaseRoute = resolve;
  });
  installFetch(async (url, method) => {
    const held = holdNext && method === "GET" && (url.pathname === "/api/markets" || url.pathname === "/api/leaderboard");
    if (held) holdNext = false;
    if (method === "GET" && url.pathname === "/api/markets") {
      loads += 1;
      const response = settled
        ? jsonResponse({ predictions: [], perps: [], positions: { predictionPositions: [], perpPositions: [] } })
        : marketsResponse(200);
      if (held) await routeHold;
      return response;
    }
    if (held) await routeHold;
    if (method === "GET" && url.pathname === "/api/auth/me") {
      return Promise.resolve(jsonResponse({ authenticated: true, viewer: socialViewer, acceptedCountries: ["+1"], publicAppUrl: "https://feed.local" }));
    }
    return Promise.resolve(jsonResponse({ message: `unexpected ${method} ${url.pathname}` }, 500));
  });
  setStoreState({ viewer: socialViewer, localUiMode: "social", route, positions: [] });
  if (heldBefore) await loadPositionsSilent();
  expect(hasAtRiskOpenPositions(getStoreSnapshot())).toBe(heldBefore);
  const loadsBefore = loads;
  reconnectRealtime();
  const send = (type: string) => eventSources.at(-1)?.dispatchEvent(new MessageEvent(type, { data: JSON.stringify({ type, marketId: "pred-a" }) }));
  holdNext = route !== "Home";
  if (holdNext) send("market.prediction");
  settled = true;
  send(eventType);
  releaseRoute();
  await vi.waitFor(() => expect(loads - loadsBefore).toBe(marketsLoads));
  for (let i = 0; i < 10; i += 1) await Promise.resolve();
  expect(loads - loadsBefore).toBe(marketsLoads);
  expect(hasAtRiskOpenPositions(getStoreSnapshot())).toBe(noticeAfter);
});

it('Game boot on a Markets link stays on Markets (spec/app/navigation.md, "Story: Switch between Game mode and Social mode")', async () => {
  stubStorage(null);
  const { replaceState } = stubWindow("/markets", "?ticker=TSLAI");
  const s = await bootAndSettle(LOGGED_OUT);
  expect(s.localUiMode).toBe("game");
  expect(s.route).toBe("Markets");
  expect(replaceState).not.toHaveBeenCalled();
});

it('toggling to Social while logged out persists the choice (spec/app/navigation.md, "Story: Switch between Game mode and Social mode")', async () => {
  const store = stubStorage(null);
  stubEventSource();
  stubFetch(LOGGED_OUT);
  const { setPlayMode } = await import("../src/web/store-auth.ts");
  const { getStoreSnapshot } = await import("../src/web/store-core.ts");
  await setPlayMode("social");
  expect(store.get(KEY)).toBe("social");
  expect(getStoreSnapshot().localUiMode).toBe("social");
});
