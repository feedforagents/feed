// spec/auth/oauth.md, "Story: Authorize one MCP client over OAuth 2.1 or Device Flow and rotate tokens safely"
import { afterEach, describe, expect, it, vi } from "vitest";
import { loadOAuthConsent } from "../src/web/store-auth.ts";
import { getStoreSnapshot, setStoreState } from "../src/web/store-core.ts";
import { installDeferredFetchQueue, jsonResponse } from "./deferred-fetch.ts";

const consentKey = (clientId: string) => `GET /api/oauth/consent?client_id=${clientId}`;

function consentBody(clientId: string, clientName: string) {
  return {
    clientId,
    clientName,
    redirectUri: "https://example.com/callback",
    scopes: ["read"],
    state: `state-${clientId}`,
    resource: "https://feed.fun/mcp",
    codeChallenge: "challenge",
    codeChallengeMethod: "S256",
    responseType: "code",
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
  setStoreState({ oauthConsent: null, oauthLoading: false, oauthError: null });
});

describe("oauth consent load race", () => {
  it('a stale consent reply must not replace the newer client on the consent screen (spec/auth/oauth.md, "Story: Authorize one MCP client over OAuth 2.1 or Device Flow and rotate tokens safely")', async () => {
    setStoreState({ oauthConsent: null, oauthLoading: false, oauthError: null });
    const queue = installDeferredFetchQueue();
    const stale = loadOAuthConsent("?client_id=client-a");
    const current = loadOAuthConsent("?client_id=client-b");
    queue.resolveOldest(consentKey("client-b"), jsonResponse(consentBody("client-b", "Client B")));
    await current;
    expect(getStoreSnapshot().oauthConsent?.clientId).toBe("client-b");
    queue.resolveOldest(consentKey("client-a"), jsonResponse(consentBody("client-a", "Client A")));
    await stale;
    expect(getStoreSnapshot().oauthConsent?.clientId).toBe("client-b");
    expect(getStoreSnapshot().oauthLoading).toBe(false);
    expect(getStoreSnapshot().oauthError).toBeNull();
  });

  it('a stale consent failure must not clear the newer client on the consent screen (spec/auth/oauth.md, "Story: Authorize one MCP client over OAuth 2.1 or Device Flow and rotate tokens safely")', async () => {
    setStoreState({ oauthConsent: null, oauthLoading: false, oauthError: null });
    const queue = installDeferredFetchQueue();
    const stale = loadOAuthConsent("?client_id=client-a");
    const current = loadOAuthConsent("?client_id=client-b");
    queue.resolveOldest(consentKey("client-b"), jsonResponse(consentBody("client-b", "Client B")));
    await current;
    queue.resolveOldest(consentKey("client-a"), jsonResponse({ message: "Consent expired" }, 400));
    await stale;
    expect(getStoreSnapshot().oauthConsent?.clientId).toBe("client-b");
    expect(getStoreSnapshot().oauthLoading).toBe(false);
    expect(getStoreSnapshot().oauthError).toBeNull();
  });
});
