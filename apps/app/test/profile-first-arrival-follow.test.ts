// spec/social/moderation.md, "Story: Block, mute, follow, and report users or posts"
import { afterEach, describe, expect, it, vi } from "vitest";
import { getStoreSnapshot, setStoreState } from "../src/web/store-core.ts";
import { loadProfile, toggleFollow } from "../src/web/store-world.ts";
import { installDeferredFetchQueue, jsonResponse } from "./deferred-fetch.ts";
import { aliceViewer, bobPostRaw, makeProfileBundle, resetModerationStore } from "./moderation-fixtures.ts";

function profilePayload(handle: string, displayName: string, followersCount: number, followingCount: number, viewerFollows: boolean, posts: unknown[] = []) {
  return {
    profile: {
      id: handle,
      handle,
      displayName,
      kind: "user",
      followersCount,
      followingCount,
      postsCount: posts.length,
      viewerFollows,
      viewerFollowedBy: false,
      viewerBlocks: false,
      viewerMutes: false,
    },
    posts,
    positions: [],
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
  resetModerationStore();
});

describe("profile arrival after a follow commits", () => {
  it('a follow that commits while the target profile is first loading is reflected when the stale first load lands (spec/social/moderation.md, "Story: Block, mute, follow, and report users or posts")', async () => {
    const queue = installDeferredFetchQueue();
    setStoreState({ viewer: aliceViewer, route: "Profile", profileHandle: "bob", profileBundle: null });

    const arrival = loadProfile("bob");
    const follow = toggleFollow("bob", false);
    queue.resolveOldest("POST /api/users/bob/follow", jsonResponse({ following: true }));
    await follow;

    queue.resolveOldest("GET /api/users/bob", jsonResponse(profilePayload("bob", "Bob Trader", 6, 4, false, [bobPostRaw])));
    await arrival;
    queue.resolveOldest("GET /api/users/bob", jsonResponse(profilePayload("bob", "Bob Trader", 7, 4, true, [{ ...bobPostRaw, viewerFollows: true }])));

    await vi.waitFor(() => {
      const bundle = getStoreSnapshot().profileBundle;
      expect(bundle?.summary.isFollowing).toBe(true);
      expect(bundle?.summary.followersCount).toBe(7);
    });
    expect(getStoreSnapshot().profileBundle?.posts[0]?.card.isFollowingAuthor).toBe(true);
  });

  it('a follow started before a profile refresh but committing during it is reflected when the stale refresh lands (spec/social/moderation.md, "Story: Block, mute, follow, and report users or posts")', async () => {
    const queue = installDeferredFetchQueue();
    setStoreState({
      viewer: aliceViewer,
      route: "Profile",
      profileHandle: "bob",
      profileBundle: makeProfileBundle("bob", "Bob Trader", 6, 4, false),
    });

    const follow = toggleFollow("bob", false);
    expect(getStoreSnapshot().profileBundle?.summary.isFollowing).toBe(true);

    const refresh = loadProfile("bob");
    queue.resolveOldest("POST /api/users/bob/follow", jsonResponse({ following: true }));
    await follow;

    queue.resolveOldest("GET /api/users/bob", jsonResponse(profilePayload("bob", "Bob Trader", 6, 4, false)));
    await refresh;
    queue.resolveOldest("GET /api/users/bob", jsonResponse(profilePayload("bob", "Bob Trader", 7, 4, true)));

    await vi.waitFor(() => {
      const bundle = getStoreSnapshot().profileBundle;
      expect(bundle?.summary.isFollowing).toBe(true);
      expect(bundle?.summary.followersCount).toBe(7);
    });
  });

  it('a follow that commits while the own profile is first loading is reflected in the own Following count (spec/social/moderation.md, "Story: Block, mute, follow, and report users or posts")', async () => {
    const queue = installDeferredFetchQueue();
    setStoreState({ viewer: aliceViewer, route: "Profile", profileHandle: "alice", profileBundle: null });

    const arrival = loadProfile("alice");
    const follow = toggleFollow("bob", false);
    queue.resolveOldest("POST /api/users/bob/follow", jsonResponse({ following: true }));
    await follow;

    queue.resolveOldest("GET /api/users/alice", jsonResponse(profilePayload("alice", "Alice Player", 2, 4, false)));
    await arrival;
    queue.resolveOldest("GET /api/users/alice", jsonResponse(profilePayload("alice", "Alice Player", 2, 5, false)));

    await vi.waitFor(() => {
      expect(getStoreSnapshot().profileBundle?.summary.followingCount).toBe(5);
    });
  });

  it('a first profile load with no follow commit during it lands as fetched (spec/social/moderation.md, "Story: Block, mute, follow, and report users or posts")', async () => {
    const queue = installDeferredFetchQueue();
    setStoreState({ viewer: aliceViewer, route: "Profile", profileHandle: "bob", profileBundle: null });

    const arrival = loadProfile("bob");
    queue.resolveOldest("GET /api/users/bob", jsonResponse(profilePayload("bob", "Bob Trader", 6, 4, false)));
    await arrival;

    const bundle = getStoreSnapshot().profileBundle;
    expect(bundle?.summary.isFollowing).toBe(false);
    expect(bundle?.summary.followersCount).toBe(6);
    expect(getStoreSnapshot().profileLoading).toBe(false);
  });
});
