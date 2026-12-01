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
    resolveAt(key: string, index: number, res: Response): void {
      const list = held.get(key);
      const next = list?.splice(index, 1)[0];
      if (!next) throw new Error(`No pending request for ${key} at ${index}`);
      next.resolve(res);
    },
    resolveOldest(key: string, res: Response): void {
      this.resolveAt(key, 0, res);
    },
  };
}

async function settle(): Promise<void> {
  for (let i = 0; i < 20; i += 1) {
    await Promise.resolve();
  }
}

async function startSocialSwitchThenSignOut() {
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
  return { net, switching };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("setPlayMode replies that land after session or navigation changes", () => {
  it('a mode switch reply that lands after sign-out does not resurrect the signed-out viewer (spec/app/navigation.md, "Story: Switch between Game mode and Social mode")', async () => {
    const { net, switching } = await startSocialSwitchThenSignOut();
    expect(getStoreSnapshot().viewer).toBeNull();

    net.resolveOldest("POST /api/auth/mode", jsonResponse({ mode: "social" }));
    const switched = await switching;
    const snap = getStoreSnapshot();
    expect(snap.viewer).toBeNull();
    expect(snap.localUiMode).toBe("game");
    expect(switched).toBe(false);
  });

  it('a failed mode switch reply that lands after sign-out does not set a stale error notice (spec/app/navigation.md, "Story: Switch between Game mode and Social mode")', async () => {
    const { net, switching } = await startSocialSwitchThenSignOut();

    net.resolveOldest("POST /api/auth/mode", jsonResponse({ message: "Mode update failed" }, 500));
    const switched = await switching;
    const snap = getStoreSnapshot();
    expect(switched).toBe(false);
    expect(snap.viewer).toBeNull();
    expect(snap.errorMessage).toBeNull();
  });

  it.each([
    { result: "successful", reply: () => jsonResponse({ mode: "social" }) },
    { result: "failed", reply: () => jsonResponse({ message: "Previous mode update failed" }, 503) },
  ])('a $result mode reply from an ended session leaves the current switch pending after signing into the same account (spec/app/navigation.md, "Story: Switch between Game mode and Social mode")', async ({ reply }) => {
    const { net, switching: previousSwitch } = await startSocialSwitchThenSignOut();
    const signingIn = hydrateAuth();
    net.resolveOldest("GET /api/auth/me", jsonResponse({ authenticated: true, viewer: aliceViewer }));
    await signingIn;

    const currentSwitch = setPlayMode("social");
    net.resolveOldest("POST /api/auth/mode", reply());
    const appliedPrevious = await previousSwitch;
    const waiting = getStoreSnapshot();

    net.resolveOldest("POST /api/auth/mode", jsonResponse({ mode: "social" }));
    const appliedCurrent = await currentSwitch;
    expect({
      appliedPrevious,
      account: waiting.viewer?.accountId,
      modeWhileWaiting: waiting.viewer?.uiMode,
      errorWhileWaiting: waiting.errorMessage,
      appliedCurrent,
      finalMode: getStoreSnapshot().viewer?.uiMode,
    }).toEqual({
      appliedPrevious: false,
      account: aliceViewer.accountId,
      modeWhileWaiting: "game",
      errorWhileWaiting: null,
      appliedCurrent: true,
      finalMode: "social",
    });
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

  it('a committed mode switch still applies when a duplicate click fails with 429 (spec/app/navigation.md, "Story: Switch between Game mode and Social mode")', async () => {
    const net = installModeControlFetch();
    setStoreState({
      viewer: { ...aliceViewer, uiMode: "game" },
      localUiMode: "game",
      route: "Home",
      walletView: false,
      errorMessage: null,
    });

    const first = setPlayMode("social");
    const duplicate = setPlayMode("social");
    await settle();

    net.resolveAt("POST /api/auth/mode", 1, jsonResponse({ message: "Too many requests" }, 429));
    expect(await duplicate).toBe(false);

    net.resolveOldest("POST /api/auth/mode", jsonResponse({ mode: "social" }));
    expect(await first).toBe(true);
    expect(getStoreSnapshot().viewer?.uiMode).toBe("social");
    expect(getStoreSnapshot().localUiMode).toBe("social");
  });

  it('an older mode switch reply that lands after a newer committed switch does not revert the mode (spec/app/navigation.md, "Story: Switch between Game mode and Social mode")', async () => {
    const net = installModeControlFetch();
    setStoreState({
      viewer: { ...aliceViewer, uiMode: "game" },
      localUiMode: "game",
      route: "Home",
      walletView: false,
    });

    const first = setPlayMode("social");
    await settle();

    setStoreState({ viewer: { ...aliceViewer, uiMode: "social" }, localUiMode: "social" });
    const newer = setPlayMode("game");
    await settle();

    net.resolveAt("POST /api/auth/mode", 1, jsonResponse({ mode: "game" }));
    expect(await newer).toBe(true);
    expect(getStoreSnapshot().viewer?.uiMode).toBe("game");

    net.resolveOldest("POST /api/auth/mode", jsonResponse({ mode: "social" }));
    expect(await first).toBe(false);
    expect(getStoreSnapshot().viewer?.uiMode).toBe("game");
    expect(getStoreSnapshot().localUiMode).toBe("game");
  });
});
