// @vitest-environment happy-dom
// spec/social/posts.md, "Story: Like, repost, follow, and block enforcement"
import { afterEach, describe, expect, it, vi } from "vitest";
import { getStoreSnapshot, setStoreState } from "../src/web/store-core.ts";
import { repostPost } from "../src/web/store-world.ts";
import { aliceViewer, decodedPost, jsonPayload, postRaw, resetModerationStore } from "./moderation-fixtures.ts";

const erinViewer = { ...aliceViewer, accountId: "erin", handle: "erin", displayName: "Erin Fox" };

function seedAliceWithPost(): void {
  setStoreState({
    viewer: aliceViewer,
    route: "Home",
    feedPosts: [decodedPost(postRaw({ id: "post-1", repostCount: 5, repostedByViewer: false }))],
    errorMessage: null,
  });
}

function switchViewerToErin(): void {
  setStoreState({
    viewer: erinViewer,
    feedPosts: [decodedPost(postRaw({ id: "post-1", repostCount: 5, repostedByViewer: false }))],
    errorMessage: null,
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
  resetModerationStore();
});

describe("repost in-flight lock after an account switch", () => {
  it('allows the new account to repost the same post while the previous account request is still in flight (spec/social/posts.md, "Story: Like, repost, follow, and block enforcement")', async () => {
    const resolvers: Array<(res: Response) => void> = [];
    vi.stubGlobal("fetch", () => new Promise<Response>((resolve) => { resolvers.push(resolve); }));
    seedAliceWithPost();

    const aliceRepost = repostPost("post-1");
    expect(getStoreSnapshot().feedPosts[0]?.card.reposted).toBe(true);
    switchViewerToErin();
    const erinRepost = repostPost("post-1");
    const dispatchedRequests = resolvers.length;

    resolvers[1]?.(jsonPayload({ postId: "post-1", reposted: true, repostCount: 6 }));
    await erinRepost;
    resolvers[0]?.(jsonPayload({ postId: "post-1", reposted: true, repostCount: 6 }));
    await aliceRepost;

    const s = getStoreSnapshot();
    expect({
      dispatchedRequests,
      viewer: s.viewer?.accountId,
      reposted: s.feedPosts[0]?.card.reposted,
      repostCount: s.feedPosts[0]?.card.repostCount,
      error: s.errorMessage,
    }).toEqual({
      dispatchedRequests: 2,
      viewer: "erin",
      reposted: true,
      repostCount: 6,
      error: null,
    });
  });

  it('still blocks a second repost from the same account while one is in flight (spec/social/posts.md, "Story: Like, repost, follow, and block enforcement")', async () => {
    const resolvers: Array<(res: Response) => void> = [];
    vi.stubGlobal("fetch", () => new Promise<Response>((resolve) => { resolvers.push(resolve); }));
    seedAliceWithPost();

    const first = repostPost("post-1");
    void repostPost("post-1");
    expect(resolvers.length).toBe(1);

    resolvers[0]?.(jsonPayload({ postId: "post-1", reposted: true, repostCount: 6 }));
    await first;
    expect(getStoreSnapshot().feedPosts[0]?.card.reposted).toBe(true);
    expect(getStoreSnapshot().feedPosts[0]?.card.repostCount).toBe(6);
  });

  it('still completes a same-account repost normally (spec/social/posts.md, "Story: Like, repost, follow, and block enforcement")', async () => {
    const resolvers: Array<(res: Response) => void> = [];
    vi.stubGlobal("fetch", () => new Promise<Response>((resolve) => { resolvers.push(resolve); }));
    seedAliceWithPost();

    const toggle = repostPost("post-1");
    resolvers[0]?.(jsonPayload({ postId: "post-1", reposted: true, repostCount: 6 }));
    await toggle;
    expect(getStoreSnapshot().feedPosts[0]?.card.reposted).toBe(true);
    expect(getStoreSnapshot().feedPosts[0]?.card.repostCount).toBe(6);
    expect(getStoreSnapshot().errorMessage).toBeNull();
  });
});
