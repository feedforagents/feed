// @vitest-environment happy-dom
// spec/social/posts.md, "Story: Like, repost, follow, and block enforcement"
import { afterEach, describe, expect, it, vi } from "vitest";
import { logout } from "../src/web/store-auth.ts";
import { getStoreSnapshot, setStoreState } from "../src/web/store-core.ts";
import { toggleLike } from "../src/web/store-world.ts";
import { installDeferredFetch, jsonResponse, settle } from "./deferred-fetch.ts";
import { aliceViewer, decodedPost, postRaw } from "./moderation-fixtures.ts";

type Pending = ReturnType<typeof installDeferredFetch>;

const erinViewer = { ...aliceViewer, accountId: "erin", handle: "erin", displayName: "Erin Fox" };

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

async function landStaleLikeForNextViewer(pending: Pending, viewer: typeof erinViewer | null): Promise<void> {
  setStoreState({
    ...(viewer ? { viewer } : {}),
    feedPosts: [decodedPost(postRaw({ id: "post-1", likeCount: 6, likedByViewer: false }))],
  });
  pending.get("POST /api/posts/post-1/like")?.resolve(jsonResponse({ postId: "post-1", liked: true, likeCount: 6 }));
  await settle();
  expect(getStoreSnapshot().feedPosts[0]?.card.liked).toBe(false);
}

function showPostForViewer(viewer: typeof aliceViewer, likeCount: number, likedByViewer: boolean): void {
  setStoreState({
    viewer,
    feedPosts: [decodedPost(postRaw({ id: "post-1", likeCount, likedByViewer }))],
    errorMessage: null,
  });
}

async function likeAgainWhileStaleReplyLands(pending: Pending, viewer: typeof aliceViewer): Promise<void> {
  const staleLike = pending.get("POST /api/posts/post-1/like");
  showPostForViewer(viewer, 6, false);
  const toggle = toggleLike("post-1");
  expect(getStoreSnapshot().feedPosts[0]?.card.liked).toBe(true);
  expect(getStoreSnapshot().feedPosts[0]?.card.likeCount).toBe(7);
  staleLike?.resolve(jsonResponse({ postId: "post-1", liked: true, likeCount: 6 }));
  await settle();
  void toggleLike("post-1");
  expect(getStoreSnapshot().feedPosts[0]?.card.liked).toBe(true);
  expect(getStoreSnapshot().feedPosts[0]?.card.likeCount).toBe(7);
  pending.get("POST /api/posts/post-1/like")?.resolve(jsonResponse({ postId: "post-1", liked: true, likeCount: 7 }));
  await toggle;
  expect(getStoreSnapshot().feedPosts[0]?.card.liked).toBe(true);
  expect(getStoreSnapshot().feedPosts[0]?.card.likeCount).toBe(7);
}

async function expectCommittedLikeSurvivesRelikeFailure(status: number, message: string): Promise<void> {
  const pending = await likeThenSignOut();
  const staleLike = pending.get("POST /api/posts/post-1/like");
  showPostForViewer(aliceViewer, 5, false);
  const relike = toggleLike("post-1");
  staleLike?.resolve(jsonResponse({ postId: "post-1", liked: true, likeCount: 6 }));
  await settle();
  pending.get("POST /api/posts/post-1/like")?.resolve(jsonResponse({ message }, status));
  await relike;
  expect(getStoreSnapshot().feedPosts[0]?.card.liked).toBe(true);
  expect(getStoreSnapshot().feedPosts[0]?.card.likeCount).toBe(6);
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("a like reply that lands after the session ends", () => {
  it('does not mark the post liked for the next account (spec/social/posts.md, "Story: Like, repost, follow, and block enforcement")', async () => {
    const pending = await likeThenSignOut();
    await landStaleLikeForNextViewer(pending, erinViewer);
    expect(getStoreSnapshot().feedPosts[0]?.card.likeCount).toBe(6);
  });

  it('does not mark the post liked for a signed-out visitor (spec/social/posts.md, "Story: Like, repost, follow, and block enforcement")', async () => {
    const pending = await likeThenSignOut();
    await landStaleLikeForNextViewer(pending, null);
  });

  it('lets the next account like the same post while the stale reply is still in flight (spec/social/posts.md, "Story: Like, repost, follow, and block enforcement")', async () => {
    const pending = await likeThenSignOut();
    await likeAgainWhileStaleReplyLands(pending, erinViewer);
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

  it('keeps a same-account re-like in flight when the pre-sign-out like lands (spec/social/posts.md, "Story: Like, repost, follow, and block enforcement")', async () => {
    const pending = await likeThenSignOut();
    await likeAgainWhileStaleReplyLands(pending, aliceViewer);
  });

  it('does not let a pre-sign-out like failure overwrite a same-account re-like (spec/social/posts.md, "Story: Like, repost, follow, and block enforcement")', async () => {
    const pending = await likeThenSignOut();
    const staleLike = pending.get("POST /api/posts/post-1/like");
    showPostForViewer(aliceViewer, 5, false);
    const relike = toggleLike("post-1");
    pending.get("POST /api/posts/post-1/like")?.resolve(jsonResponse({ postId: "post-1", liked: true, likeCount: 6 }));
    await relike;
    staleLike?.resolve(jsonResponse({ message: "Network request failed" }, 504));
    await settle();
    expect(getStoreSnapshot().feedPosts[0]?.card.liked).toBe(true);
    expect(getStoreSnapshot().feedPosts[0]?.card.likeCount).toBe(6);
    expect(getStoreSnapshot().errorMessage).toBeNull();
  });

  it('does not let a pre-sign-out like overwrite a same-account unlike (spec/social/posts.md, "Story: Like, repost, follow, and block enforcement")', async () => {
    const pending = await likeThenSignOut();
    const staleLike = pending.get("POST /api/posts/post-1/like");
    showPostForViewer(aliceViewer, 6, true);
    const unlike = toggleLike("post-1");
    pending.get("DELETE /api/posts/post-1/like")?.resolve(jsonResponse({ postId: "post-1", liked: false, likeCount: 5 }));
    await unlike;
    staleLike?.resolve(jsonResponse({ postId: "post-1", liked: true, likeCount: 6 }));
    await settle();
    expect(getStoreSnapshot().feedPosts[0]?.card.liked).toBe(false);
    expect(getStoreSnapshot().feedPosts[0]?.card.likeCount).toBe(5);
  });

  it('applies a like that lands after the same account signs in again (spec/social/posts.md, "Story: Like, repost, follow, and block enforcement")', async () => {
    const pending = await likeThenSignOut();
    setStoreState({
      viewer: aliceViewer,
      feedPosts: [decodedPost(postRaw({ id: "post-1", likeCount: 5, likedByViewer: false }))],
    });
    pending.get("POST /api/posts/post-1/like")?.resolve(jsonResponse({ postId: "post-1", liked: true, likeCount: 6 }));
    await settle();
    expect(getStoreSnapshot().feedPosts[0]?.card.liked).toBe(true);
    expect(getStoreSnapshot().feedPosts[0]?.card.likeCount).toBe(6);
  });

  it('keeps the committed like when the re-like fails after the pre-sign-out like lands (spec/social/posts.md, "Story: Like, repost, follow, and block enforcement")', async () => {
    await expectCommittedLikeSurvivesRelikeFailure(400, "Rate limited");
  });

  it('keeps the committed like when the re-like times out after the pre-sign-out like lands (spec/social/posts.md, "Story: Like, repost, follow, and block enforcement")', async () => {
    await expectCommittedLikeSurvivesRelikeFailure(504, "Network request failed");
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
