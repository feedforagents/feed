// @vitest-environment happy-dom
// spec/social/posts.md, "Story: Like, repost, follow, and block enforcement"
import { afterEach, describe, expect, it, vi } from "vitest";
import { logout } from "../src/web/store-auth.ts";
import { getStoreSnapshot, setStoreState } from "../src/web/store-core.ts";
import { toggleLike } from "../src/web/store-world.ts";
import { installDeferredFetch, jsonResponse } from "./deferred-fetch.ts";
import { aliceViewer, decodedPost, postRaw } from "./moderation-fixtures.ts";

type Pending = ReturnType<typeof installDeferredFetch>;

const erinViewer = { ...aliceViewer, accountId: "erin", handle: "erin", displayName: "Erin Fox" };

async function settle(): Promise<void> {
  for (let i = 0; i < 30; i += 1) {
    await Promise.resolve();
  }
}

function resolveRest(pending: Pending, body: unknown): void {
  for (const [key, deferred] of pending) {
    if (key === "POST /api/posts/post-1/like") continue;
    deferred.resolve(jsonResponse(body));
    pending.delete(key);
  }
}

async function likeThenSignOut(): Promise<Pending> {
  const pending = installDeferredFetch();
  setStoreState({
    viewer: aliceViewer,
    route: "Home",
    feedPosts: [decodedPost(postRaw({ id: "post-1", likeCount: 5, likedByViewer: false }))],
    errorMessage: null,
  });
  const toggle = toggleLike("post-1");
  expect(getStoreSnapshot().feedPosts[0]?.card.liked).toBe(true);
  const signingOut = logout();
  pending.get("POST /api/auth/logout")?.resolve(jsonResponse({}));
  await settle();
  resolveRest(pending, { items: [], nextCursor: null });
  await signingOut;
  expect(getStoreSnapshot().viewer).toBeNull();
  void toggle;
  return pending;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("a like reply that lands after the session ends", () => {
  it('does not mark the post liked for the next account (spec/social/posts.md, "Story: Like, repost, follow, and block enforcement")', async () => {
    const pending = await likeThenSignOut();
    setStoreState({
      viewer: erinViewer,
      feedPosts: [decodedPost(postRaw({ id: "post-1", likeCount: 6, likedByViewer: false }))],
    });
    pending.get("POST /api/posts/post-1/like")?.resolve(jsonResponse({ postId: "post-1", liked: true, likeCount: 6 }));
    await settle();
    expect(getStoreSnapshot().feedPosts[0]?.card.liked).toBe(false);
    expect(getStoreSnapshot().feedPosts[0]?.card.likeCount).toBe(6);
  });

  it('does not mark the post liked for a signed-out visitor (spec/social/posts.md, "Story: Like, repost, follow, and block enforcement")', async () => {
    const pending = await likeThenSignOut();
    setStoreState({
      feedPosts: [decodedPost(postRaw({ id: "post-1", likeCount: 6, likedByViewer: false }))],
    });
    pending.get("POST /api/posts/post-1/like")?.resolve(jsonResponse({ postId: "post-1", liked: true, likeCount: 6 }));
    await settle();
    expect(getStoreSnapshot().feedPosts[0]?.card.liked).toBe(false);
  });

  it('does not show the previous account like failure after an account switch (spec/social/posts.md, "Story: Like, repost, follow, and block enforcement")', async () => {
    const pending = await likeThenSignOut();
    setStoreState({
      viewer: erinViewer,
      feedPosts: [decodedPost(postRaw({ id: "post-1", likeCount: 5, likedByViewer: false }))],
      errorMessage: null,
    });
    pending.get("POST /api/posts/post-1/like")?.resolve(jsonResponse({ message: "Like failed" }, 500));
    await settle();
    expect(getStoreSnapshot().feedPosts[0]?.card.liked).toBe(false);
    expect(getStoreSnapshot().errorMessage).toBeNull();
  });

  it('still applies a like that lands in the same session (spec/social/posts.md, "Story: Like, repost, follow, and block enforcement")', async () => {
    const pending = installDeferredFetch();
    setStoreState({
      viewer: aliceViewer,
      route: "Home",
      feedPosts: [decodedPost(postRaw({ id: "post-1", likeCount: 5, likedByViewer: false }))],
    });
    const toggle = toggleLike("post-1");
    pending.get("POST /api/posts/post-1/like")?.resolve(jsonResponse({ postId: "post-1", liked: true, likeCount: 6 }));
    await toggle;
    expect(getStoreSnapshot().feedPosts[0]?.card.liked).toBe(true);
    expect(getStoreSnapshot().feedPosts[0]?.card.likeCount).toBe(6);
  });
});
