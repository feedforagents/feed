// spec/social/moderation.md, "Story: Block, mute, follow, and report users or posts"
import { afterEach, describe, expect, it, vi } from "vitest";
import { logout } from "../src/web/store-auth.ts";
import { getStoreSnapshot, setStoreState } from "../src/web/store-core.ts";
import { toggleBlock } from "../src/web/store-world.ts";
import { installDeferredFetch, jsonResponse } from "./deferred-fetch.ts";
import { aliceViewer, bobPostRaw, decodedPost, makeProfileBundle } from "./moderation-fixtures.ts";

type Pending = ReturnType<typeof installDeferredFetch>;

const erinViewer = { ...aliceViewer, accountId: "erin", handle: "erin", displayName: "Erin Fox" };

async function settle(): Promise<void> {
  for (let i = 0; i < 30; i += 1) {
    await Promise.resolve();
  }
}

function bobBundleForErin() {
  const bundle = makeProfileBundle("bob", "Bob Trader", 5, 3, false);
  return {
    ...bundle,
    summary: { ...bundle.summary, isFollowing: true },
    viewerFollowedBy: true,
    posts: [decodedPost(bobPostRaw)],
    postsCount: 1,
  };
}

async function blockThenSignOut(blockedAtStart: boolean): Promise<{ pending: Pending; toggle: Promise<void> }> {
  const pending = installDeferredFetch();
  const bundle = makeProfileBundle("bob", "Bob Trader", 5, 3, false);
  setStoreState({
    viewer: aliceViewer,
    route: "Profile",
    feedTab: "latest",
    profileHandle: "bob",
    profileBundle: { ...bundle, summary: { ...bundle.summary, isBlocked: blockedAtStart } },
    feedPosts: [decodedPost(bobPostRaw)],
    blockedAccounts: blockedAtStart
      ? [{ id: "bob", handle: "bob", displayName: "Bob Trader", avatarUrl: null, bio: "" }]
      : [],
    statusMessage: null,
    errorMessage: null,
  });
  const toggle = toggleBlock("bob");
  const signingOut = logout();
  pending.get("POST /api/auth/logout")?.resolve(jsonResponse({}));
  await settle();
  for (const [key, deferred] of pending) {
    if (key.endsWith("/api/users/bob/block")) continue;
    deferred.resolve(jsonResponse({ items: [], nextCursor: null }));
    pending.delete(key);
  }
  await signingOut;
  expect(getStoreSnapshot().viewer).toBeNull();
  return { pending, toggle };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("a block reply that lands after the session ends", () => {
  it('does not mark the profile blocked for the next account (spec/social/moderation.md, "Story: Block, mute, follow, and report users or posts")', async () => {
    const { pending, toggle } = await blockThenSignOut(false);
    setStoreState({
      viewer: erinViewer,
      route: "Profile",
      profileHandle: "bob",
      profileBundle: bobBundleForErin(),
      feedPosts: [decodedPost(bobPostRaw)],
      statusMessage: "Welcome back.",
    });
    pending.get("POST /api/users/bob/block")?.resolve(jsonResponse({ blocked: true }));
    await toggle;
    await settle();
    const s = getStoreSnapshot();
    expect(s.profileBundle?.summary.isBlocked).toBe(false);
    expect(s.profileBundle?.summary.isFollowing).toBe(true);
    expect(s.profileBundle?.summary.followersCount).toBe(5);
    expect(s.profileBundle?.viewerFollowedBy).toBe(true);
    expect(s.feedPosts.map((p) => p.card.id)).toEqual(["bob-post"]);
    expect(s.statusMessage).toBe("Welcome back.");
  });

  it('does not hide the author from a signed-out visitor (spec/social/moderation.md, "Story: Block, mute, follow, and report users or posts")', async () => {
    const { pending, toggle } = await blockThenSignOut(false);
    setStoreState({
      feedPosts: [decodedPost(bobPostRaw)],
      statusMessage: "Signed out.",
    });
    pending.get("POST /api/users/bob/block")?.resolve(jsonResponse({ blocked: true }));
    await toggle;
    await settle();
    const s = getStoreSnapshot();
    expect(s.feedPosts.map((p) => p.card.id)).toEqual(["bob-post"]);
    expect(s.statusMessage).toBe("Signed out.");
  });

  it('does not show the previous account block failure after an account switch (spec/social/moderation.md, "Story: Block, mute, follow, and report users or posts")', async () => {
    const { pending, toggle } = await blockThenSignOut(false);
    setStoreState({ viewer: erinViewer, errorMessage: null });
    pending.get("POST /api/users/bob/block")?.resolve(jsonResponse({ message: "Block failed" }, 500));
    await toggle;
    await settle();
    expect(getStoreSnapshot().errorMessage).toBeNull();
  });

  it('does not drop the next account blocked-list entry when an unblock lands late (spec/social/moderation.md, "Story: Block, mute, follow, and report users or posts")', async () => {
    const { pending, toggle } = await blockThenSignOut(true);
    setStoreState({
      viewer: erinViewer,
      blockedAccounts: [{ id: "bob", handle: "bob", displayName: "Bob Trader", avatarUrl: null, bio: "" }],
      statusMessage: "Welcome back.",
    });
    pending.get("DELETE /api/users/bob/block")?.resolve(jsonResponse({ blocked: false }));
    await settle();
    for (const [key, deferred] of pending) {
      deferred.resolve(jsonResponse({ items: [], nextCursor: null }));
      pending.delete(key);
    }
    await toggle;
    await settle();
    const s = getStoreSnapshot();
    expect(s.blockedAccounts.map((a) => a.handle)).toEqual(["bob"]);
    expect(s.statusMessage).toBe("Welcome back.");
  });

  it('still applies a block that lands in the same session (spec/social/moderation.md, "Story: Block, mute, follow, and report users or posts")', async () => {
    const pending = installDeferredFetch();
    const bundle = makeProfileBundle("bob", "Bob Trader", 5, 3, false);
    setStoreState({
      viewer: aliceViewer,
      route: "Profile",
      feedTab: "latest",
      profileHandle: "bob",
      profileBundle: bundle,
      feedPosts: [decodedPost(bobPostRaw)],
      statusMessage: null,
      errorMessage: null,
    });
    const toggle = toggleBlock("bob");
    pending.get("POST /api/users/bob/block")?.resolve(jsonResponse({ blocked: true }));
    await toggle;
    await settle();
    const s = getStoreSnapshot();
    expect(s.profileBundle?.summary.isBlocked).toBe(true);
    expect(s.feedPosts).toEqual([]);
    expect(s.statusMessage).toBe("Blocked @bob.");
  });
});
