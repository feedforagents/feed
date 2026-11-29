// spec/auth/phone.md, "Story: Onboard once, change phone, sign out everywhere, or delete after cooldown"
import { afterEach, describe, expect, it, vi } from "vitest";
import { confirmPhoneChange, hydrateAuth, logout, startPhoneChange } from "../src/web/store-auth.ts";
import { getStoreSnapshot, setStoreState } from "../src/web/store-core.ts";
import { type Deferred, installFetch, jsonResponse } from "./deferred-fetch.ts";
import { aliceViewer } from "./moderation-fixtures.ts";

const alice = { ...aliceViewer, accountId: "alice", phoneLast2: "01", phoneVerifiedAt: 1000 };
const bob = { ...aliceViewer, accountId: "bob", handle: "bob", displayName: "Bob Trader", phoneLast2: "77", phoneVerifiedAt: 1500 };

async function drainMicrotasks(): Promise<void> {
  for (let i = 0; i < 20; i += 1) {
    await Promise.resolve();
  }
}

function installPhoneHarness(meViewer: typeof alice | typeof bob | null = null) {
  const held = new Map<string, Array<Deferred>>();
  const seen: string[] = [];
  installFetch((url, method) => {
    const key = `${method} ${url.pathname}`;
    seen.push(key);
    if (key === "POST /api/auth/phone/change/start" || key === "POST /api/auth/phone/change/confirm") {
      return new Promise<Response>((resolve) => {
        const list = held.get(key) ?? [];
        list.push({ resolve });
        held.set(key, list);
      });
    }
    if (key === "GET /api/auth/me") {
      return Promise.resolve(jsonResponse(
        meViewer
          ? { authenticated: true, viewer: meViewer, acceptedCountries: ["+1"], publicAppUrl: "https://feed.fun" }
          : { authenticated: false, viewer: null, acceptedCountries: ["+1"], publicAppUrl: "https://feed.fun" },
      ));
    }
    return Promise.resolve(jsonResponse({ items: [], nextCursor: null }));
  });
  return {
    seen,
    meCount: () => seen.filter((k) => k === "GET /api/auth/me").length,
    resolveNext(key: string, res: Response) {
      const next = held.get(key)?.shift();
      if (!next) throw new Error(`Missing pending request: ${key}`);
      next.resolve(res);
    },
  };
}

function seedAlice(): void {
  setStoreState({ viewer: alice, route: "Settings", statusMessage: null, errorMessage: null, toasts: [] });
}

async function runDuringSessionChange(
  action: () => Promise<boolean>,
  key: string,
  response: Response,
  transition: "logout" | "switch",
) {
  const net = installPhoneHarness(transition === "switch" ? bob : null);
  seedAlice();
  const inFlight = action();
  await drainMicrotasks();
  if (transition === "logout") await logout();
  else await hydrateAuth();
  const meBefore = net.meCount();
  net.resolveNext(key, response);
  const ok = await inFlight;
  return { ok, snap: getStoreSnapshot(), extraMeCalls: net.meCount() - meBefore };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("phone change replies that land after sign-out or an account switch", () => {
  it('startPhoneChange after sign-out does not overwrite the signed-out notice or advance (spec/auth/phone.md, "Story: Onboard once, change phone, sign out everywhere, or delete after cooldown")', async () => {
    const { ok, snap } = await runDuringSessionChange(
      () => startPhoneChange("+14155550199"),
      "POST /api/auth/phone/change/start",
      jsonResponse({}),
      "logout",
    );
    expect(ok).toBe(false);
    expect(snap.viewer).toBeNull();
    expect(snap.statusMessage).toBe("Signed out.");
    expect(snap.errorMessage).toBeNull();
  });

  it('failed startPhoneChange after an account switch does not surface the previous account error (spec/auth/phone.md, "Story: Onboard once, change phone, sign out everywhere, or delete after cooldown")', async () => {
    const { ok, snap } = await runDuringSessionChange(
      () => startPhoneChange("+14155550199"),
      "POST /api/auth/phone/change/start",
      jsonResponse({ message: "Phone already in use" }, 409),
      "switch",
    );
    expect(ok).toBe(false);
    expect(snap.viewer?.accountId).toBe("bob");
    expect(snap.errorMessage).toBeNull();
  });

  it('confirmPhoneChange after sign-out does not overwrite the signed-out notice or re-hydrate auth (spec/auth/phone.md, "Story: Onboard once, change phone, sign out everywhere, or delete after cooldown")', async () => {
    const { ok, snap, extraMeCalls } = await runDuringSessionChange(
      () => confirmPhoneChange("+14155550199", "123456"),
      "POST /api/auth/phone/change/confirm",
      jsonResponse({ account: { ...alice, phoneLast2: "99", phoneVerifiedAt: 2000 } }),
      "logout",
    );
    expect(ok).toBe(false);
    expect(snap.viewer).toBeNull();
    expect(snap.statusMessage).toBe("Signed out.");
    expect(extraMeCalls).toBe(0);
  });

  it('confirmPhoneChange after an account switch leaves the active account untouched and drops stale notices (spec/auth/phone.md, "Story: Onboard once, change phone, sign out everywhere, or delete after cooldown")', async () => {
    const { ok, snap, extraMeCalls } = await runDuringSessionChange(
      () => confirmPhoneChange("+14155550199", "123456"),
      "POST /api/auth/phone/change/confirm",
      jsonResponse({ account: { ...alice, phoneLast2: "99", phoneVerifiedAt: 2000 } }),
      "switch",
    );
    expect(ok).toBe(false);
    expect(snap.viewer?.accountId).toBe("bob");
    expect(snap.viewer?.phoneLast2).toBe("77");
    expect(snap.statusMessage).toBeNull();
    expect(extraMeCalls).toBe(0);
  });

  it('failed confirmPhoneChange after sign-out does not set a stale error notice (spec/auth/phone.md, "Story: Onboard once, change phone, sign out everywhere, or delete after cooldown")', async () => {
    const { ok, snap } = await runDuringSessionChange(
      () => confirmPhoneChange("+14155550199", "000000"),
      "POST /api/auth/phone/change/confirm",
      jsonResponse({ message: "Incorrect verification code." }, 401),
      "logout",
    );
    expect(ok).toBe(false);
    expect(snap.errorMessage).toBeNull();
  });

  it('signed-out calls to startPhoneChange and confirmPhoneChange return false without issuing requests (spec/auth/phone.md, "Story: Onboard once, change phone, sign out everywhere, or delete after cooldown")', async () => {
    const net = installPhoneHarness();
    setStoreState({ viewer: null, route: "Settings", statusMessage: null, errorMessage: null, toasts: [] });
    expect(await startPhoneChange("+14155550199")).toBe(false);
    expect(await confirmPhoneChange("+14155550199", "123456")).toBe(false);
    expect(net.seen).toEqual([]);
  });

  it('same-session startPhoneChange still sets the verification notice and returns true (spec/auth/phone.md, "Story: Onboard once, change phone, sign out everywhere, or delete after cooldown")', async () => {
    const net = installPhoneHarness(alice);
    seedAlice();
    const starting = startPhoneChange("+14155550199");
    await drainMicrotasks();
    net.resolveNext("POST /api/auth/phone/change/start", jsonResponse({}));
    expect(await starting).toBe(true);
    expect(getStoreSnapshot().statusMessage).toBe("Verification code sent to new number.");
  });
});
