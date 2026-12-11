// spec/auth/oauth.md, "Story: Authorize headless agents through RFC 8628 device flow at `/link`"
import { afterEach, expect, it, vi } from "vitest";
import { lookupDeviceCode } from "../src/web/store-auth.ts";
import { getStoreSnapshot, setStoreState } from "../src/web/store-core.ts";
import { installDeferredFetchQueue, jsonResponse } from "./deferred-fetch.ts";

afterEach(() => {
  vi.unstubAllGlobals();
});

function seedLookup(): void {
  setStoreState({ deviceLookup: null, deviceLookupLoading: false, linkError: null, linkStatus: null });
}

it("a stale pairing-code lookup failure does not wipe the newer lookup result", async () => {
  seedLookup();
  const queue = installDeferredFetchQueue();
  const first = lookupDeviceCode("AAAA-1111");
  const second = lookupDeviceCode("BBBB-2222");

  queue.resolveOldest(
    "GET /api/oauth/device/lookup?userCode=BBBB-2222",
    jsonResponse({ userCode: "BBBB-2222", clientId: "client-2", clientName: "Second Agent", scopes: ["read"] }),
  );
  await second;
  expect(getStoreSnapshot().deviceLookup?.clientName).toBe("Second Agent");

  queue.resolveOldest(
    "GET /api/oauth/device/lookup?userCode=AAAA-1111",
    jsonResponse({ message: "Pairing code expired" }, 404),
  );
  await first;

  const s = getStoreSnapshot();
  expect(s.deviceLookup?.userCode).toBe("BBBB-2222");
  expect(s.linkError).toBeNull();
  expect(s.deviceLookupLoading).toBe(false);
});

it("a stale pairing-code lookup success does not replace the newer lookup result", async () => {
  seedLookup();
  const queue = installDeferredFetchQueue();
  const first = lookupDeviceCode("AAAA-1111");
  const second = lookupDeviceCode("BBBB-2222");

  queue.resolveOldest(
    "GET /api/oauth/device/lookup?userCode=BBBB-2222",
    jsonResponse({ userCode: "BBBB-2222", clientId: "client-2", clientName: "Second Agent", scopes: ["read"] }),
  );
  await second;

  queue.resolveOldest(
    "GET /api/oauth/device/lookup?userCode=AAAA-1111",
    jsonResponse({ userCode: "AAAA-1111", clientId: "client-1", clientName: "First Agent", scopes: ["read", "trade"] }),
  );
  await first;

  const s = getStoreSnapshot();
  expect(s.deviceLookup?.userCode).toBe("BBBB-2222");
  expect(s.deviceLookup?.clientName).toBe("Second Agent");
  expect(s.linkError).toBeNull();
  expect(s.deviceLookupLoading).toBe(false);
});
