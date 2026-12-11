// spec/app/navigation.md, "Story: Browse public world content without a login wall"
import { afterEach, describe, expect, it, vi } from "vitest";
import { hydrateAuth, logout } from "../src/web/store-auth.ts";
import { getStoreSnapshot, setStoreState } from "../src/web/store-core.ts";
import { type Deferred, installFetch, jsonResponse } from "./deferred-fetch.ts";
import { aliceViewer } from "./moderation-fixtures.ts";

async function settle(): Promise<void> {
  for (let i = 0; i < 30; i += 1) {
    await Promise.resolve();
  }
}

function installAuthControlFetch() {
  const held = new Map<string, Array<Deferred>>();
  installFetch((url, method) => {
    const key = `${method} ${url.pathname}`;
    if (key === "GET /api/auth/me" || key === "POST /api/auth/logout") {
      return new Promise<Response>((resolve) => {
        const list = held.get(key) ?? [];
        list.push({ resolve });
        held.set(key, list);
      });
    }
    return Promise.resolve(
      jsonResponse({ items: [], nextCursor: null, notifications: [], unreadCount: 0, chats: [], invites: [], predictions: [], perps: [], trending: [], articles: [] }),
    );
  });
  return {
    resolveOldest(key: string, res: Response): void {
      const next = held.get(key)?.shift();
      if (!next) throw new Error(`No pending request for ${key}`);
      next.resolve(res);
    },
    resolveNewest(key: string, res: Response): void {
      const next = held.get(key)?.pop();
      if (!next) throw new Error(`No pending request for ${key}`);
      next.resolve(res);
    },
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("hydrateAuth replies that land after session changes", () => {
  it('an auth reply in flight at sign-out does not resurrect the signed-out viewer (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async () => {
    const net = installAuthControlFetch();
    setStoreState({ viewer: aliceViewer, route: "Home" });

    const hydrating = hydrateAuth();
    await settle();
    const signingOut = logout();
    await settle();
    net.resolveOldest("POST /api/auth/logout", jsonResponse({}));
    await signingOut;
    expect(getStoreSnapshot().viewer).toBeNull();

    net.resolveOldest("GET /api/auth/me", jsonResponse({ authenticated: true, viewer: aliceViewer }));
    await hydrating;

    expect(getStoreSnapshot().viewer).toBeNull();
  });

  it('an older auth reply does not overwrite a newer account switch (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async () => {
    const net = installAuthControlFetch();
    const bobViewer = { ...aliceViewer, accountId: "bob", handle: "bob", displayName: "Bob" };
    setStoreState({ viewer: aliceViewer, route: "Home" });

    const staleHydrate = hydrateAuth();
    await settle();
    const freshHydrate = hydrateAuth();
    await settle();

    net.resolveNewest("GET /api/auth/me", jsonResponse({ authenticated: true, viewer: bobViewer }));
    await freshHydrate;
    expect(getStoreSnapshot().viewer?.accountId).toBe("bob");

    net.resolveOldest("GET /api/auth/me", jsonResponse({ authenticated: true, viewer: aliceViewer }));
    await staleHydrate;

    expect(getStoreSnapshot().viewer?.accountId).toBe("bob");
  });
});
