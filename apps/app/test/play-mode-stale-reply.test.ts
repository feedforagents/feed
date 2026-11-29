// spec/app/navigation.md, "Story: Switch between Game mode and Social mode"
import { afterEach, describe, expect, it, vi } from "vitest";
import { hydrateAuth, logout, setPlayMode } from "../src/web/store-auth.ts";
import { getStoreSnapshot, setStoreState } from "../src/web/store-core.ts";
import { type Deferred, installFetch, jsonResponse } from "./deferred-fetch.ts";
import { aliceViewer } from "./moderation-fixtures.ts";

function installModeControlFetch() {
  const held = new Map<string, Array<Deferred>>();
  installFetch((url, method) => {
    const key = `${method} ${url.pathname}`;
    if (key === "POST /api/auth/mode" || key === "POST /api/auth/logout" || key === "GET /api/auth/me") {
      return new Promise<Response>((resolve) => {
        const list = held.get(key) ?? [];
        list.push({ resolve });
        held.set(key, list);
      });
    }
    return Promise.resolve(jsonResponse({ items: [], nextCursor: null, notifications: [], chats: [], predictions: [], perps: [] }));
  });
  return {
    resolveOldest(key: string, res: Response): void {
      const next = held.get(key)?.shift();
      if (!next) throw new Error(`No pending request for ${key}`);
      next.resolve(res);
    },
  };
}

async function settle(): Promise<void> {
  for (let i = 0; i < 20; i += 1) {
    await Promise.resolve();
  }
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("setPlayMode replies that land after session or navigation changes", () => {
  it('a mode switch reply that lands after sign-out does not resurrect the signed-out viewer (spec/app/navigation.md, "Story: Switch between Game mode and Social mode")', async () => {
    const net = installModeControlFetch();
    setStoreState({
      viewer: { ...aliceViewer, uiMode: "game" },
      localUiMode: "game",
      route: "Settings",
      walletView: false,
      errorMessage: null,
      statusMessage: null,
    });

    const switching = setPlayMode("social");
    await settle();

    const signingOut = logout();
    await settle();
    net.resolveOldest("POST /api/auth/logout", jsonResponse({}));
    await signingOut;
    expect(getStoreSnapshot().viewer).toBeNull();

    net.resolveOldest("POST /api/auth/mode", jsonResponse({ mode: "social" }));
    const switched = await switching;
    const snap = getStoreSnapshot();
    expect(snap.viewer).toBeNull();
    expect(snap.localUiMode).toBe("game");
    expect(switched).toBe(false);
  });

  it('a failed mode switch reply that lands after sign-out does not set a stale error notice (spec/app/navigation.md, "Story: Switch between Game mode and Social mode")', async () => {
    const net = installModeControlFetch();
    setStoreState({
      viewer: { ...aliceViewer, uiMode: "game" },
      localUiMode: "game",
      route: "Settings",
      walletView: false,
      errorMessage: null,
      statusMessage: null,
    });

    const switching = setPlayMode("social");
    await settle();

    const signingOut = logout();
    await settle();
    net.resolveOldest("POST /api/auth/logout", jsonResponse({}));
    await signingOut;

    net.resolveOldest("POST /api/auth/mode", jsonResponse({ message: "Mode update failed" }, 500));
    const switched = await switching;
    const snap = getStoreSnapshot();
    expect(switched).toBe(false);
    expect(snap.viewer).toBeNull();
    expect(snap.errorMessage).toBeNull();
  });

  it('a mode switch reply that lands after an account switch does not overwrite the new viewer (spec/app/navigation.md, "Story: Switch between Game mode and Social mode")', async () => {
    const net = installModeControlFetch();
    setStoreState({
      viewer: { ...aliceViewer, uiMode: "game" },
      localUiMode: "game",
      route: "Home",
      walletView: false,
    });

    const switching = setPlayMode("social");
    await settle();

    const rehydrating = hydrateAuth();
    await settle();
    net.resolveOldest("GET /api/auth/me", jsonResponse({
      authenticated: true,
      viewer: { ...aliceViewer, accountId: "bob", handle: "bob", displayName: "Bob Trader", uiMode: "game" },
      acceptedCountries: ["+1"],
      publicAppUrl: "https://feed.fun",
    }));
    await rehydrating;
    expect(getStoreSnapshot().viewer?.accountId).toBe("bob");

    net.resolveOldest("POST /api/auth/mode", jsonResponse({ mode: "social" }));
    const switched = await switching;
    const snap = getStoreSnapshot();
    expect(snap.viewer?.accountId).toBe("bob");
    expect(snap.viewer?.uiMode).toBe("game");
    expect(snap.localUiMode).toBe("game");
    expect(switched).toBe(false);
  });

  it('a mode switch to Social uses the current route and viewer when the reply lands (spec/app/navigation.md, "Story: Switch between Game mode and Social mode")', async () => {
    const net = installModeControlFetch();
    setStoreState({
      viewer: { ...aliceViewer, uiMode: "game", displayName: "Alice Old" },
      localUiMode: "game",
      route: "Home",
      walletView: false,
    });

    const switching = setPlayMode("social");
    await settle();

    setStoreState({
      viewer: { ...aliceViewer, uiMode: "game", displayName: "Alice Fresh" },
      route: "Markets",
      walletView: false,
    });

    net.resolveOldest("POST /api/auth/mode", jsonResponse({ mode: "social" }));
    const switched = await switching;
    const snap = getStoreSnapshot();
    expect(switched).toBe(true);
    expect(snap.viewer?.accountId).toBe(aliceViewer.accountId);
    expect(snap.viewer?.displayName).toBe("Alice Fresh");
    expect(snap.viewer?.uiMode).toBe("social");
    expect(snap.localUiMode).toBe("social");
    expect(snap.route).toBe("Home");
  });

  it('a mode switch to Game keeps the route the user navigated to while the request was in flight (spec/app/navigation.md, "Story: Switch between Game mode and Social mode")', async () => {
    const net = installModeControlFetch();
    setStoreState({
      viewer: { ...aliceViewer, uiMode: "social" },
      localUiMode: "social",
      route: "Settings",
      walletView: false,
    });

    const switching = setPlayMode("game");
    await settle();

    setStoreState({ route: "Home" });

    net.resolveOldest("POST /api/auth/mode", jsonResponse({ mode: "game" }));
    const switched = await switching;
    const snap = getStoreSnapshot();
    expect(switched).toBe(true);
    expect(snap.viewer?.uiMode).toBe("game");
    expect(snap.route).toBe("Home");
  });
});
