// spec/auth/agentGrant.md, "Story: Connect at most one agent per account with clear attribution"
import { afterEach, describe, expect, it, vi } from "vitest";
import { hydrateAuth, logout, revokeAgentGrant } from "../src/web/store-auth.ts";
import { getStoreSnapshot, setStoreState } from "../src/web/store-core.ts";
import { type Deferred, installFetch, jsonResponse } from "./deferred-fetch.ts";
import { aliceViewer } from "./moderation-fixtures.ts";

const aliceGrant = {
  grantId: "grant-claude-1",
  clientName: "Claude",
  agentMark: "Claude" as const,
  scopes: { read: true, socialWrite: true, messages: true, trade: true },
  connectedAt: "2h ago",
  lastUsedAt: "4m ago",
};

function installRevokeControlFetch() {
  const held = new Map<string, Array<Deferred>>();
  installFetch((url, method) => {
    const key = `${method} ${url.pathname}`;
    if (key === "POST /api/auth/agent-grant/revoke" || key === "POST /api/auth/logout" || key === "GET /api/auth/me") {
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

function seedAliceSettingsState(viewer: typeof aliceViewer = aliceViewer): void {
  setStoreState({
    viewer: { ...viewer, agentGrant: aliceGrant },
    route: "Settings",
    errorMessage: null,
    statusMessage: null,
  });
}

async function startRevoke(): Promise<{ revoking: Promise<void> }> {
  const revoking = revokeAgentGrant();
  await settle();
  return { revoking };
}

async function signOut(net: ReturnType<typeof installRevokeControlFetch>): Promise<void> {
  const signingOut = logout();
  await settle();
  net.resolveOldest("POST /api/auth/logout", jsonResponse({}));
  await signingOut;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("revokeAgentGrant replies that land after session changes", () => {
  it('a revoke reply that lands after sign-out does not resurrect the signed-out viewer (spec/auth/agentGrant.md, "Story: Connect at most one agent per account with clear attribution")', async () => {
    const net = installRevokeControlFetch();
    seedAliceSettingsState();

    const { revoking } = await startRevoke();

    await signOut(net);
    expect(getStoreSnapshot().viewer).toBeNull();

    net.resolveOldest("POST /api/auth/agent-grant/revoke", jsonResponse({}));
    await revoking;
    expect(getStoreSnapshot().viewer).toBeNull();
  });

  it('a revoke reply that lands after an account switch does not overwrite the new viewer (spec/auth/agentGrant.md, "Story: Connect at most one agent per account with clear attribution")', async () => {
    const net = installRevokeControlFetch();
    seedAliceSettingsState();

    const { revoking } = await startRevoke();

    const rehydrating = hydrateAuth();
    await settle();
    net.resolveOldest("GET /api/auth/me", jsonResponse({
      authenticated: true,
      viewer: { ...aliceViewer, accountId: "bob", handle: "bob", displayName: "Bob Trader", agentGrant: { ...aliceGrant, grantId: "grant-bob-1" } },
      acceptedCountries: ["+1"],
      publicAppUrl: "https://feed.fun",
    }));
    await rehydrating;
    expect(getStoreSnapshot().viewer?.accountId).toBe("bob");

    net.resolveOldest("POST /api/auth/agent-grant/revoke", jsonResponse({}));
    await revoking;
    const snap = getStoreSnapshot();
    expect(snap.viewer?.accountId).toBe("bob");
    expect(snap.viewer?.agentGrant?.grantId).toBe("grant-bob-1");
  });

  it.each([
    { revoked: true, grantId: aliceGrant.grantId },
    { revoked: false, grantId: null },
  ])('a revoke reply clears the original grant without reverting fresher fields (spec/auth/agentGrant.md, "Story: Connect at most one agent per account with clear attribution")', async (receipt) => {
    const net = installRevokeControlFetch();
    seedAliceSettingsState({ ...aliceViewer, displayName: "Alice Old" });

    const { revoking } = await startRevoke();

    setStoreState({
      viewer: { ...aliceViewer, displayName: "Alice Fresh", agentGrant: aliceGrant },
    });

    net.resolveOldest("POST /api/auth/agent-grant/revoke", jsonResponse(receipt));
    await revoking;
    const snap = getStoreSnapshot();
    expect(snap.viewer?.accountId).toBe(aliceViewer.accountId);
    expect(snap.viewer?.displayName).toBe("Alice Fresh");
    expect(snap.viewer?.agentGrant).toBeNull();
  });

  it('a revoke receipt for the original grant preserves a newer grant on the same account (spec/auth/agentGrant.md, "Story: Connect at most one agent per account with clear attribution")', async () => {
    const net = installRevokeControlFetch();
    seedAliceSettingsState();
    const { revoking } = await startRevoke();
    const newerGrant = { ...aliceGrant, grantId: "grant-claude-2" };
    setStoreState({ viewer: { ...aliceViewer, agentGrant: newerGrant } });

    net.resolveOldest("POST /api/auth/agent-grant/revoke", jsonResponse({ revoked: true, grantId: aliceGrant.grantId }));
    await revoking;

    const snap = getStoreSnapshot();
    expect({ grant: snap.viewer?.agentGrant, notice: snap.statusMessage }).toEqual({ grant: newerGrant, notice: null });
  });

  it('a failed revoke reply that lands after sign-out does not set a stale error notice (spec/auth/agentGrant.md, "Story: Connect at most one agent per account with clear attribution")', async () => {
    const net = installRevokeControlFetch();
    seedAliceSettingsState();

    const { revoking } = await startRevoke();

    await signOut(net);

    net.resolveOldest("POST /api/auth/agent-grant/revoke", jsonResponse({ message: "Revoke failed" }, 500));
    await revoking;
    const snap = getStoreSnapshot();
    expect(snap.viewer).toBeNull();
    expect(snap.errorMessage).toBeNull();
  });
});
