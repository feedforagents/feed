// spec/social/moderation.md, "Story: Block, mute, follow, and report users or posts"
import { afterEach, expect, it, vi } from "vitest";
import { getStoreSnapshot, setStoreState } from "../src/web/store-core.ts";
import { loadModerationLists, resetAccountLoads, toggleBlock, toggleMute } from "../src/web/store-world.ts";
import { aliceViewer, resetModerationStore } from "./moderation-fixtures.ts";

const bobEntry = { id: "bob", handle: "bob", displayName: "Bob Trader", avatarUrl: null, bio: "" };
const carolEntry = { id: "carol", handle: "carol", displayName: "Carol Analyst", avatarUrl: null, bio: "" };
const daveEntry = { id: "dave", handle: "dave", displayName: "Dave Ops", avatarUrl: null, bio: "" };

afterEach(() => {
  vi.unstubAllGlobals();
  resetModerationStore();
  setStoreState({ blockedAccounts: [], mutedAccounts: [], moderationLoading: false, errorMessage: null, statusMessage: null });
});

function lists(): { blocked: string[]; muted: string[]; loading: boolean } {
  const s = getStoreSnapshot();
  return {
    blocked: s.blockedAccounts.map((a) => a.handle),
    muted: s.mutedAccounts.map((a) => a.handle),
    loading: s.moderationLoading,
  };
}

async function settle(): Promise<void> {
  for (let i = 0; i < 30; i += 1) {
    await Promise.resolve();
  }
}

it('Unblocking in Settings while the blocked list reload is in flight is not undone when the stale list lands (spec/social/moderation.md, "Story: Block, mute, follow, and report users or posts")', async () => {
  let serverBlocked = true;
  let releaseStale: () => void = () => {};
  const staleGate = new Promise<void>((resolve) => { releaseStale = resolve; });
  let blocksRequests = 0;
  vi.stubGlobal("fetch", (input: RequestInfo | URL, init?: RequestInit) => {
    const url = input instanceof URL ? input.href : typeof input === "string" ? input : input.url;
    const method = init?.method ?? "GET";
    if (url.startsWith("/api/moderation/blocks")) {
      blocksRequests += 1;
      if (blocksRequests === 1) return staleGate.then(() => Response.json({ items: [bobEntry] }));
      return Promise.resolve(Response.json({ items: serverBlocked ? [bobEntry] : [] }));
    }
    if (url.startsWith("/api/moderation/mutes")) {
      return Promise.resolve(Response.json({ items: [carolEntry] }));
    }
    if (url.includes("/api/users/bob/block")) {
      serverBlocked = method !== "DELETE";
      return Promise.resolve(Response.json({ blocked: serverBlocked }));
    }
    if (url.startsWith("/api/notifications")) return Promise.resolve(Response.json({ items: [], unreadCount: 0 }));
    if (url.startsWith("/api/feed")) return Promise.resolve(Response.json({ items: [], nextCursor: null }));
    return Promise.resolve(Response.json({}, { status: 404 }));
  });

  setStoreState({
    viewer: aliceViewer,
    route: "Settings",
    blockedAccounts: [bobEntry],
    mutedAccounts: [carolEntry],
    moderationLoading: false,
    errorMessage: null,
  });

  const reloading = loadModerationLists();
  await toggleBlock("bob", true);
  expect(lists().blocked).toEqual([]);
  releaseStale();
  await reloading;
  await settle();
  await settle();

  expect(lists()).toEqual({ blocked: [], muted: ["carol"], loading: false });
});

it('Muting in Settings while an earlier list load is in flight survives the stale load landing after the fresh one (spec/social/moderation.md, "Story: Block, mute, follow, and report users or posts")', async () => {
  let serverMuted = false;
  let releaseStale: () => void = () => {};
  const staleGate = new Promise<void>((resolve) => { releaseStale = resolve; });
  let mutesRequests = 0;
  vi.stubGlobal("fetch", (input: RequestInfo | URL, init?: RequestInit) => {
    const url = input instanceof URL ? input.href : typeof input === "string" ? input : input.url;
    const method = init?.method ?? "GET";
    if (url.startsWith("/api/moderation/mutes")) {
      mutesRequests += 1;
      if (mutesRequests === 1) return staleGate.then(() => Response.json({ items: [] }));
      return Promise.resolve(Response.json({ items: serverMuted ? [daveEntry] : [] }));
    }
    if (url.startsWith("/api/moderation/blocks")) return Promise.resolve(Response.json({ items: [] }));
    if (url.includes("/api/users/dave/mute")) {
      serverMuted = method !== "DELETE";
      return Promise.resolve(Response.json({ muted: serverMuted }));
    }
    if (url.startsWith("/api/notifications")) return Promise.resolve(Response.json({ items: [], unreadCount: 0 }));
    if (url.startsWith("/api/feed")) return Promise.resolve(Response.json({ items: [], nextCursor: null }));
    return Promise.resolve(Response.json({}, { status: 404 }));
  });

  setStoreState({
    viewer: aliceViewer,
    route: "Settings",
    blockedAccounts: [],
    mutedAccounts: [],
    moderationLoading: false,
    errorMessage: null,
  });

  const staleLoad = loadModerationLists();
  await toggleMute("dave", false);
  await settle();
  await settle();
  expect(lists().muted).toEqual(["dave"]);
  releaseStale();
  await staleLoad;
  await settle();

  expect(lists()).toEqual({ blocked: [], muted: ["dave"], loading: false });
});

it('A moderation list load in flight at sign-out does not restore the signed-out account lists for the next account (spec/social/moderation.md, "Story: Block, mute, follow, and report users or posts")', async () => {
  let releaseStale: () => void = () => {};
  const staleGate = new Promise<void>((resolve) => { releaseStale = resolve; });
  vi.stubGlobal("fetch", (input: RequestInfo | URL) => {
    const url = input instanceof URL ? input.href : typeof input === "string" ? input : input.url;
    if (url.startsWith("/api/moderation/blocks")) return staleGate.then(() => Response.json({ items: [bobEntry] }));
    if (url.startsWith("/api/moderation/mutes")) return staleGate.then(() => Response.json({ items: [carolEntry] }));
    return Promise.resolve(Response.json({}, { status: 404 }));
  });

  setStoreState({
    viewer: aliceViewer,
    route: "Settings",
    blockedAccounts: [],
    mutedAccounts: [],
    moderationLoading: false,
    errorMessage: null,
  });

  const staleLoad = loadModerationLists();
  resetAccountLoads();
  setStoreState({
    viewer: { ...aliceViewer, accountId: "erin", handle: "erin" },
    blockedAccounts: [],
    mutedAccounts: [],
    moderationLoading: false,
  });
  releaseStale();
  await staleLoad;
  await settle();

  expect(lists()).toEqual({ blocked: [], muted: [], loading: false });
});

it('A failed unblock during a blocked list reload does not drop the reload result (spec/social/moderation.md, "Story: Block, mute, follow, and report users or posts")', async () => {
  let releaseStale: () => void = () => {};
  const staleGate = new Promise<void>((resolve) => { releaseStale = resolve; });
  vi.stubGlobal("fetch", (input: RequestInfo | URL, init?: RequestInit) => {
    const url = input instanceof URL ? input.href : typeof input === "string" ? input : input.url;
    const method = init?.method ?? "GET";
    if (url.startsWith("/api/moderation/blocks")) return staleGate.then(() => Response.json({ items: [bobEntry] }));
    if (url.startsWith("/api/moderation/mutes")) return Promise.resolve(Response.json({ items: [carolEntry] }));
    if (url.includes("/api/users/bob/block") && method === "DELETE") {
      return Promise.resolve(Response.json({ message: "Unblock failed" }, { status: 500 }));
    }
    if (url.startsWith("/api/notifications")) return Promise.resolve(Response.json({ items: [], unreadCount: 0 }));
    if (url.startsWith("/api/feed")) return Promise.resolve(Response.json({ items: [], nextCursor: null }));
    return Promise.resolve(Response.json({}, { status: 404 }));
  });

  setStoreState({
    viewer: aliceViewer,
    route: "Settings",
    blockedAccounts: [bobEntry],
    mutedAccounts: [carolEntry],
    moderationLoading: false,
    errorMessage: null,
  });

  const reloading = loadModerationLists();
  await toggleBlock("bob", true);
  releaseStale();
  await reloading;
  await settle();

  expect(lists()).toEqual({ blocked: ["bob"], muted: ["carol"], loading: false });
});

it('A moderation list load with no moderation change during it applies the loaded lists (spec/social/moderation.md, "Story: Block, mute, follow, and report users or posts")', async () => {
  vi.stubGlobal("fetch", (input: RequestInfo | URL) => {
    const url = input instanceof URL ? input.href : typeof input === "string" ? input : input.url;
    if (url.startsWith("/api/moderation/blocks")) return Promise.resolve(Response.json({ items: [bobEntry] }));
    if (url.startsWith("/api/moderation/mutes")) return Promise.resolve(Response.json({ items: [carolEntry] }));
    return Promise.resolve(Response.json({}, { status: 404 }));
  });

  setStoreState({
    viewer: aliceViewer,
    route: "Settings",
    blockedAccounts: [],
    mutedAccounts: [],
    moderationLoading: false,
    errorMessage: null,
  });

  await loadModerationLists();

  expect(lists()).toEqual({ blocked: ["bob"], muted: ["carol"], loading: false });
});
