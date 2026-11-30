// spec/social/moderation.md, "Story: Block, mute, follow, and report users or posts"
import { afterEach, expect, it, vi } from "vitest";
import { getStoreSnapshot, setStoreState } from "../src/web/store-core.ts";
import { loadModerationLists, resetAccountLoads, toggleBlock, toggleMute } from "../src/web/store-world.ts";
import { aliceViewer, resetModerationStore } from "./moderation-fixtures.ts";

const bobEntry = { id: "bob", handle: "bob", displayName: "Bob Trader", avatarUrl: null, bio: "" };
const carolEntry = { id: "carol", handle: "carol", displayName: "Carol Analyst", avatarUrl: null, bio: "" };
const daveEntry = { id: "dave", handle: "dave", displayName: "Dave Ops", avatarUrl: null, bio: "" };

type Entry = typeof bobEntry;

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

function makeGate(): { promise: Promise<void>; release: () => void } {
  let release: () => void = () => {};
  const promise = new Promise<void>((resolve) => { release = resolve; });
  return { promise, release };
}

function seedSettings(blockedAccounts: Entry[], mutedAccounts: Entry[]): void {
  setStoreState({
    viewer: aliceViewer,
    route: "Settings",
    blockedAccounts,
    mutedAccounts,
    moderationLoading: false,
    errorMessage: null,
  });
}

function installModerationFetch(handler: (url: string, method: string) => Promise<Response> | null): void {
  vi.stubGlobal("fetch", (input: RequestInfo | URL, init?: RequestInit) => {
    const url = input instanceof URL ? input.href : typeof input === "string" ? input : input.url;
    const handled = handler(url, init?.method ?? "GET");
    if (handled) return handled;
    if (url.startsWith("/api/notifications")) return Promise.resolve(Response.json({ items: [], unreadCount: 0 }));
    if (url.startsWith("/api/feed")) return Promise.resolve(Response.json({ items: [], nextCursor: null }));
    return Promise.resolve(Response.json({}, { status: 404 }));
  });
}

it('Unblocking in Settings while the blocked list reload is in flight is not undone when the stale list lands (spec/social/moderation.md, "Story: Block, mute, follow, and report users or posts")', async () => {
  let serverBlocked = true;
  const stale = makeGate();
  let blocksRequests = 0;
  installModerationFetch((url, method) => {
    if (url.startsWith("/api/moderation/blocks")) {
      blocksRequests += 1;
      if (blocksRequests === 1) return stale.promise.then(() => Response.json({ items: [bobEntry] }));
      return Promise.resolve(Response.json({ items: serverBlocked ? [bobEntry] : [] }));
    }
    if (url.startsWith("/api/moderation/mutes")) return Promise.resolve(Response.json({ items: [carolEntry] }));
    if (url.includes("/api/users/bob/block")) {
      serverBlocked = method !== "DELETE";
      return Promise.resolve(Response.json({ blocked: serverBlocked }));
    }
    return null;
  });
  seedSettings([bobEntry], [carolEntry]);

  const reloading = loadModerationLists();
  await toggleBlock("bob", true);
  expect(lists().blocked).toEqual([]);
  stale.release();
  await reloading;
  await settle();
  await settle();

  expect(lists()).toEqual({ blocked: [], muted: ["carol"], loading: false });
});

it('Muting in Settings while an earlier list load is in flight survives the stale load landing after the fresh one (spec/social/moderation.md, "Story: Block, mute, follow, and report users or posts")', async () => {
  let serverMuted = false;
  const stale = makeGate();
  let mutesRequests = 0;
  installModerationFetch((url, method) => {
    if (url.startsWith("/api/moderation/mutes")) {
      mutesRequests += 1;
      if (mutesRequests === 1) return stale.promise.then(() => Response.json({ items: [] }));
      return Promise.resolve(Response.json({ items: serverMuted ? [daveEntry] : [] }));
    }
    if (url.startsWith("/api/moderation/blocks")) return Promise.resolve(Response.json({ items: [] }));
    if (url.includes("/api/users/dave/mute")) {
      serverMuted = method !== "DELETE";
      return Promise.resolve(Response.json({ muted: serverMuted }));
    }
    return null;
  });
  seedSettings([], []);

  const staleLoad = loadModerationLists();
  await toggleMute("dave", false);
  await settle();
  await settle();
  expect(lists().muted).toEqual(["dave"]);
  stale.release();
  await staleLoad;
  await settle();

  expect(lists()).toEqual({ blocked: [], muted: ["dave"], loading: false });
});

it('A new account loads its own moderation lists while the signed-out account has pending moderation requests (spec/social/moderation.md, "Story: Block, mute, follow, and report users or posts")', async () => {
  const staleLists = makeGate();
  const staleUnblock = makeGate();
  const currentLists = makeGate();
  let switchedAccount = false;
  installModerationFetch((url, method) => {
    const gate = switchedAccount ? currentLists : staleLists;
    if (url.startsWith("/api/moderation/blocks")) {
      const items = switchedAccount ? [daveEntry] : [bobEntry];
      return gate.promise.then(() => Response.json({ items }));
    }
    if (url.startsWith("/api/moderation/mutes")) {
      const items = switchedAccount ? [] : [carolEntry];
      return gate.promise.then(() => Response.json({ items }));
    }
    if (url.includes("/api/users/bob/block") && method === "DELETE") {
      return staleUnblock.promise.then(() => Response.json({ blocked: false }));
    }
    return null;
  });
  seedSettings([bobEntry], [carolEntry]);

  const staleLoad = loadModerationLists();
  const unblocking = toggleBlock("bob", true);
  resetAccountLoads();
  switchedAccount = true;
  setStoreState({
    viewer: { ...aliceViewer, accountId: "erin", handle: "erin" },
    blockedAccounts: [],
    mutedAccounts: [],
    moderationLoading: false,
  });
  staleLists.release();
  await staleLoad;
  expect(lists()).toEqual({ blocked: [], muted: [], loading: false });

  const currentLoad = loadModerationLists();
  staleUnblock.release();
  await unblocking;
  currentLists.release();
  await currentLoad;

  expect(lists()).toEqual({ blocked: ["dave"], muted: [], loading: false });
});

it('A failed unblock during a blocked list reload does not drop the reload result (spec/social/moderation.md, "Story: Block, mute, follow, and report users or posts")', async () => {
  const stale = makeGate();
  installModerationFetch((url, method) => {
    if (url.startsWith("/api/moderation/blocks")) return stale.promise.then(() => Response.json({ items: [bobEntry] }));
    if (url.startsWith("/api/moderation/mutes")) return Promise.resolve(Response.json({ items: [carolEntry] }));
    if (url.includes("/api/users/bob/block") && method === "DELETE") {
      return Promise.resolve(Response.json({ message: "Unblock failed" }, { status: 500 }));
    }
    return null;
  });
  seedSettings([bobEntry], [carolEntry]);

  const reloading = loadModerationLists();
  await toggleBlock("bob", true);
  stale.release();
  await reloading;
  await settle();

  expect(lists()).toEqual({ blocked: ["bob"], muted: ["carol"], loading: false });
});

it('A moderation list load with no moderation change during it applies the loaded lists (spec/social/moderation.md, "Story: Block, mute, follow, and report users or posts")', async () => {
  installModerationFetch((url) => {
    if (url.startsWith("/api/moderation/blocks")) return Promise.resolve(Response.json({ items: [bobEntry] }));
    if (url.startsWith("/api/moderation/mutes")) return Promise.resolve(Response.json({ items: [carolEntry] }));
    return null;
  });
  seedSettings([], []);

  await loadModerationLists();

  expect(lists()).toEqual({ blocked: ["bob"], muted: ["carol"], loading: false });
});
