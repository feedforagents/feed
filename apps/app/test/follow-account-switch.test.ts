// spec/social/moderation.md, "Story: Block, mute, follow, and report users or posts"
import { afterEach, describe, expect, it, vi } from "vitest";
import { getStoreSnapshot, setStoreState } from "../src/web/store-core.ts";
import { toggleFollow } from "../src/web/store-world.ts";
import type { AppProfileBundle } from "../src/web/types.ts";
import { installDeferredFetch, jsonResponse } from "./deferred-fetch.ts";
import { aliceViewer, makeProfileBundle, resetModerationStore } from "./moderation-fixtures.ts";

const carolViewer = { ...aliceViewer, accountId: "carol", handle: "carol", displayName: "Carol Player" };

function seedAliceViewingBob() {
  const pending = installDeferredFetch();
  setStoreState({
    viewer: aliceViewer,
    route: "Profile",
    profileHandle: "bob",
    profileBundle: makeProfileBundle("bob", "Bob Trader", 8, 4, false),
    followListItems: [],
    statusMessage: null,
    errorMessage: null,
    toasts: [],
  });
  return pending;
}

function makeBobBundleForCarol(followersCount: number, isFollowing: boolean): AppProfileBundle {
  const bundle = makeProfileBundle("bob", "Bob Trader", followersCount, 4, false);
  return { ...bundle, summary: { ...bundle.summary, isFollowing } };
}

function switchToCarolProfile(profileHandle: string, profileBundle: AppProfileBundle, viewerFollowsBob: boolean): void {
  setStoreState({
    viewer: carolViewer,
    route: "Profile",
    profileHandle,
    profileBundle,
    followListItems: [
      {
        id: "bob",
        kind: "user",
        handle: "bob",
        displayName: "Bob Trader",
        bio: "",
        avatarUrl: null,
        viewerFollows: viewerFollowsBob,
        isParody: false,
      },
    ],
    statusMessage: null,
    errorMessage: null,
    toasts: [],
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
  resetModerationStore();
});

describe("follow toggle after an account switch", () => {
  it('does not roll back the new account follow state or show the previous account error when a follow fails after switching (spec/social/moderation.md, "Story: Block, mute, follow, and report users or posts")', async () => {
    const pending = seedAliceViewingBob();
    const aliceFollow = toggleFollow("bob", false);
    switchToCarolProfile("bob", makeBobBundleForCarol(9, true), true);

    pending.get("POST /api/users/bob/follow")?.resolve(jsonResponse({ message: "Follow blocked" }, 403));
    await aliceFollow;

    const s = getStoreSnapshot();
    expect({
      viewer: s.viewer?.accountId,
      profileFollowing: s.profileBundle?.summary.isFollowing,
      profileFollowers: s.profileBundle?.summary.followersCount,
      listFollowing: s.followListItems[0]?.viewerFollows,
      error: s.errorMessage,
    }).toEqual({
      viewer: "carol",
      profileFollowing: true,
      profileFollowers: 9,
      listFollowing: true,
      error: null,
    });
  });

  it('does not show the previous account follow notice or reload the new account profile when a follow succeeds after switching (spec/social/moderation.md, "Story: Block, mute, follow, and report users or posts")', async () => {
    const pending = seedAliceViewingBob();
    const aliceFollow = toggleFollow("bob", false);
    switchToCarolProfile("dave", makeProfileBundle("dave", "Dave Maker", 3, 1, false), false);

    pending.get("POST /api/users/bob/follow")?.resolve(jsonResponse({ ok: true }));
    await aliceFollow;

    const s = getStoreSnapshot();
    expect({
      viewer: s.viewer?.accountId,
      status: s.statusMessage,
      triggeredProfileReload: pending.has("GET /api/users/dave"),
    }).toEqual({
      viewer: "carol",
      status: null,
      triggeredProfileReload: false,
    });
  });

  it('allows the new account to follow the same handle while the previous account request is still in flight (spec/social/moderation.md, "Story: Block, mute, follow, and report users or posts")', async () => {
    const resolvers: Array<(res: Response) => void> = [];
    vi.stubGlobal("fetch", () => new Promise<Response>((resolve) => { resolvers.push(resolve); }));
    setStoreState({
      viewer: aliceViewer,
      route: "Profile",
      profileHandle: "bob",
      profileBundle: makeProfileBundle("bob", "Bob Trader", 8, 4, false),
      statusMessage: null,
      errorMessage: null,
      toasts: [],
    });

    const aliceFollow = toggleFollow("bob", false);
    switchToCarolProfile("bob", makeProfileBundle("bob", "Bob Trader", 8, 4, false), false);
    const carolFollow = toggleFollow("bob", false);
    const dispatchedRequests = resolvers.length;

    resolvers[1]?.(jsonResponse({ ok: true }));
    await carolFollow;
    resolvers[0]?.(jsonResponse({ message: "Follow blocked" }, 403));
    await aliceFollow;

    const s = getStoreSnapshot();
    expect({
      dispatchedRequests,
      profileFollowing: s.profileBundle?.summary.isFollowing,
      status: s.statusMessage,
      error: s.errorMessage,
    }).toEqual({
      dispatchedRequests: 2,
      profileFollowing: true,
      status: "Following @bob.",
      error: null,
    });
  });

  it('still completes a same-account follow normally (spec/social/moderation.md, "Story: Block, mute, follow, and report users or posts")', async () => {
    const pending = seedAliceViewingBob();
    const aliceFollow = toggleFollow("bob", false);
    pending.get("POST /api/users/bob/follow")?.resolve(jsonResponse({ ok: true }));
    await aliceFollow;

    const s = getStoreSnapshot();
    expect({
      profileFollowing: s.profileBundle?.summary.isFollowing,
      profileFollowers: s.profileBundle?.summary.followersCount,
      status: s.statusMessage,
      error: s.errorMessage,
    }).toEqual({
      profileFollowing: true,
      profileFollowers: 9,
      status: "Following @bob.",
      error: null,
    });
  });
});
