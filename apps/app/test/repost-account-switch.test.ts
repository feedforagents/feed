// @vitest-environment happy-dom
// spec/social/posts.md, "Story: Like, repost, follow, and block enforcement"
import { afterEach, describe, expect, it, vi } from "vitest";
import { logout } from "../src/web/store-auth.ts";
import { getStoreSnapshot, setStoreState } from "../src/web/store-core.ts";
import { repostPost } from "../src/web/store-world.ts";
import { installDeferredFetch, jsonResponse, settle } from "./deferred-fetch.ts";
import { aliceViewer, decodedPost, postRaw } from "./moderation-fixtures.ts";

type Pending = ReturnType<typeof installDeferredFetch>;

const erinViewer = { ...aliceViewer, accountId: "erin", handle: "erin", displayName: "Erin Fox" };

function resolveBackgroundLoads(pending: Pending): void {
  for (const [key, deferred] of [...pending]) {
    if (key.endsWith("/repost")) continue;
    deferred.resolve(jsonResponse({ items: [], nextCursor: null }));
    pending.delete(key);
  }
}

async function landRepostReply(pending: Pending, viewer: typeof aliceViewer | null, countAtLanding: number): Promise<void> {
  setStoreState({
    ...(viewer ? { viewer } : {}),
    feedPosts: [decodedPost(postRaw({ id: "post-1", repostCount: countAtLanding, repostedByViewer: false }))],
  });
  pending.get("POST /api/posts/post-1/repost")?.resolve(jsonResponse({ postId: "post-1", reposted: true, repostCount: 6 }));
  await settle();
}

async function repostThenSignOut(): Promise<Pending> {
  const pending = installDeferredFetch();
  setStoreState({
    viewer: aliceViewer,
    route: "Home",
    feedPosts: [decodedPost(postRaw({ id: "post-1", repostCount: 5, repostedByViewer: false }))],
    errorMessage: null,
  });
  const toggle = repostPost("post-1");
  expect(getStoreSnapshot().feedPosts[0]?.card.reposted).toBe(true);
  const signingOut = logout();
  pending.get("POST /api/auth/logout")?.resolve(jsonResponse({}));
  await settle();
  resolveBackgroundLoads(pending);
  await signingOut;
  expect(getStoreSnapshot().viewer).toBeNull();
  void toggle;
  return pending;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("a repost reply that lands after the session ends", () => {
  it('does not mark the post reposted for the next account (spec/social/posts.md, "Story: Like, repost, follow, and block enforcement")', async () => {
    const pending = await repostThenSignOut();
    await landRepostReply(pending, erinViewer, 6);
    expect(getStoreSnapshot().feedPosts[0]?.card.reposted).toBe(false);
    expect(getStoreSnapshot().feedPosts[0]?.card.repostCount).toBe(6);
  });

  it('does not mark the post reposted for a signed-out visitor (spec/social/posts.md, "Story: Like, repost, follow, and block enforcement")', async () => {
    const pending = await repostThenSignOut();
    await landRepostReply(pending, null, 6);
    expect(getStoreSnapshot().feedPosts[0]?.card.reposted).toBe(false);
  });

  it('does not show the previous account repost failure after an account switch (spec/social/posts.md, "Story: Like, repost, follow, and block enforcement")', async () => {
    const pending = await repostThenSignOut();
    setStoreState({
      viewer: erinViewer,
      feedPosts: [decodedPost(postRaw({ id: "post-1", repostCount: 5, repostedByViewer: false }))],
      errorMessage: null,
    });
    pending.get("POST /api/posts/post-1/repost")?.resolve(jsonResponse({ message: "Repost failed" }, 500));
    await settle();
    expect(getStoreSnapshot().feedPosts[0]?.card.reposted).toBe(false);
    expect(getStoreSnapshot().errorMessage).toBeNull();
  });

  it('still applies a repost that lands after the same account signs in again (spec/social/posts.md, "Story: Like, repost, follow, and block enforcement")', async () => {
    const pending = await repostThenSignOut();
    await landRepostReply(pending, aliceViewer, 5);
    expect(getStoreSnapshot().feedPosts[0]?.card.reposted).toBe(true);
    expect(getStoreSnapshot().feedPosts[0]?.card.repostCount).toBe(6);
  });

  it('still applies a repost that lands in the same session (spec/social/posts.md, "Story: Like, repost, follow, and block enforcement")', async () => {
    const pending = installDeferredFetch();
    setStoreState({
      viewer: aliceViewer,
      route: "Home",
      feedPosts: [decodedPost(postRaw({ id: "post-1", repostCount: 5, repostedByViewer: false }))],
    });
    const toggle = repostPost("post-1");
    pending.get("POST /api/posts/post-1/repost")?.resolve(jsonResponse({ postId: "post-1", reposted: true, repostCount: 6 }));
    await toggle;
    expect(getStoreSnapshot().feedPosts[0]?.card.reposted).toBe(true);
    expect(getStoreSnapshot().feedPosts[0]?.card.repostCount).toBe(6);
  });
});
