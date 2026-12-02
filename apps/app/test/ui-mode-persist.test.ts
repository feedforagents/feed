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

function stubFetchModeAware(failMeAfterGameSave = false, meAccountId = "acc-1", initialUiMode = "game") {
  let uiMode = initialUiMode;
  let gameSaveDone = false;
  const json = (body: unknown) => Promise.resolve(Response.json(body));
  const fetchMock: typeof fetch = (input, init) => {
    const raw = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
    const path = new URL(raw, "https://feed.local").pathname;
    if (path === "/api/auth/mode") {
      const bodyStr = typeof init?.body === "string" ? init.body : "";
      if (bodyStr.includes('"social"')) uiMode = "social";
      if (bodyStr.includes('"game"')) {
        uiMode = "game";
        gameSaveDone = true;
      }
      return json({ ok: true, uiMode });
    }
    if (path === "/api/auth/me") {
      if (failMeAfterGameSave && gameSaveDone) return Promise.resolve(Response.json({ message: "Auth lookup failed" }, { status: 500 }));
      return json({
        authenticated: true,
        viewer: {
          accountId: meAccountId,
          handle: "gamer",
          displayName: "Gamer",
          uiMode,
          balanceCents: uiMode === "social" ? 0 : 10500,
          startingGrantCents: uiMode === "social" ? 0 : 10000,
        },
        acceptedCountries: ["+1"],
        publicAppUrl: "https://feed.local",
      });
    }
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

const SOCIAL_VIEWER = { ...GAME_VIEWER, viewer: { ...GAME_VIEWER.viewer, uiMode: "social" } };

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

async function bootSignedIn(mode: "game" | "social", failMeAfterGameSave = false) {
  stubStorage(mode === "social" ? "social" : null);
  stubWindow("/", "");
  const s = await bootAndSettle(mode === "social" ? SOCIAL_VIEWER : GAME_VIEWER);
  expect(s.viewer?.uiMode).toBe(mode);
  stubFetchModeAware(failMeAfterGameSave, "acc-1", mode);
  const { hydrateAuth, setPlayMode } = await import("../src/web/store-auth.ts");
  const { getStoreSnapshot } = await import("../src/web/store-core.ts");
  await hydrateAuth();
  const settled = getStoreSnapshot();
  expect(settled.viewer?.balanceCents).toBe(mode === "game" ? 10500 : 0);
  expect(settled.viewerBalanceKnown).toBe(mode === "game");
  return { setPlayMode, getStoreSnapshot };
}

it('switching modes while signed in keeps the last known real balance and re-syncs it from auth/me (spec/app/navigation.md, "Story: Switch between Game mode and Social mode")', async () => {
  const { setPlayMode, getStoreSnapshot } = await bootSignedIn("game");
  await setPlayMode("social");
  expect(getStoreSnapshot().viewer?.uiMode).toBe("social");
  expect(getStoreSnapshot().viewer?.balanceCents).toBe(10500);
  await setPlayMode("game");
  expect(getStoreSnapshot().viewer?.uiMode).toBe("game");
  expect(getStoreSnapshot().viewer?.balanceCents).toBe(10500);
});

it('a failed balance re-sync after switching back to Game mode shows an error and keeps the last known balance (spec/app/navigation.md, "Story: Switch between Game mode and Social mode")', async () => {
  const { setPlayMode, getStoreSnapshot } = await bootSignedIn("game", true);
  await setPlayMode("social");
  expect(getStoreSnapshot().viewer?.uiMode).toBe("social");
  expect(getStoreSnapshot().viewer?.balanceCents).toBe(10500);
  await setPlayMode("game");
  const after = getStoreSnapshot();
  expect(after.viewer?.uiMode).toBe("game");
  expect(after.viewer?.balanceCents).toBe(10500);
  expect(after.toasts.map((t) => t.message)).toContain("Couldn't refresh your balance.");
});

async function switchToGameAfterSocialBoot(failMeAfterGameSave = false) {
  const { setPlayMode, getStoreSnapshot } = await bootSignedIn("social", failMeAfterGameSave);
  expect(getStoreSnapshot().viewerBalanceKnown).toBe(false);
  await setPlayMode("game");
  const after = getStoreSnapshot();
  expect(after.viewer?.uiMode).toBe("game");
  return after;
}

it('booting in Social mode then switching to Game mode loads the real balance (spec/app/navigation.md, "Story: Switch between Game mode and Social mode")', async () => {
  const after = await switchToGameAfterSocialBoot();
  expect(after.viewer?.balanceCents).toBe(10500);
  expect(after.viewerBalanceKnown).toBe(true);
});

it('a failed balance re-sync after switching from a Social boot to Game mode never shows the placeholder as the balance (spec/app/navigation.md, "Story: Switch between Game mode and Social mode")', async () => {
  const after = await switchToGameAfterSocialBoot(true);
  expect(after.viewer?.balanceCents).toBe(0);
  expect(after.viewerBalanceKnown).toBe(false);
  expect(after.toasts.map((t) => t.message)).toContain("Couldn't refresh your balance.");
});

it('a Social-mode auth/me for a different account does not keep the previous account balance (spec/app/navigation.md, "Story: Switch between Game mode and Social mode")', async () => {
  const { setPlayMode, getStoreSnapshot } = await bootSignedIn("game");
  stubFetchModeAware(false, "acc-2");
  await setPlayMode("social");
  const after = getStoreSnapshot();
  expect(after.viewer?.accountId).toBe("acc-2");
  expect(after.viewer?.uiMode).toBe("social");
  expect(after.viewer?.balanceCents).toBe(0);
  expect(after.viewerBalanceKnown).toBe(false);
});
