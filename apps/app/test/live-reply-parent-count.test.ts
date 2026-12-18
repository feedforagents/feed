// @vitest-environment happy-dom
// spec/social/posts.md, "Story: Create and delete posts with unified replies and attribution"
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { getStoreSnapshot, setStoreState } from "../src/web/store-core.ts";
import { navigate, reconnectRealtime } from "../src/web/store.ts";
import { decodePost, decodeProfileBundle } from "../src/web/types.ts";
import { makeViewerSession } from "./app-test-helpers.tsx";
import { postRaw, stubFetchUrl } from "./moderation-fixtures.ts";

const viewer = makeViewerSession();
const parentRaw = postRaw({
  id: "parent-post",
  authorId: "carol",
  authorHandle: "carol",
  authorDisplayName: "Carol Analyst",
  content: "Carol market note",
  replyCount: 1,
});
const otherRaw = postRaw({
  id: "other-post",
  authorId: "dave",
  authorHandle: "dave",
  authorDisplayName: "Dave",
  content: "Unrelated post",
  replyCount: 5,
});
const parentPost = decodePost(parentRaw);
const otherPost = decodePost(otherRaw);
if (parentPost === null || otherPost === null) {
  throw new Error("test fixture must decode");
}

const profileBundle = decodeProfileBundle(
  {
    profile: {
      id: "carol",
      kind: "user",
      handle: "carol",
      displayName: "Carol Analyst",
      bio: "",
      avatarUrl: null,
      bannerUrl: null,
      createdAt: Date.now() - 60_000,
      followersCount: 0,
      followingCount: 0,
      postsCount: 1,
      viewerFollows: false,
      viewerFollowedBy: false,
      viewerBlocks: false,
      viewerBlockedBy: false,
      viewerMutes: false,
      isParody: false,
    },
    posts: [parentRaw],
    nextCursor: null,
    positions: { predictionPositions: [], perpPositions: [] },
  },
  viewer.accountId,
);
if (profileBundle === null) {
  throw new Error("profile fixture must decode");
}

class StubEventSource extends EventTarget {
  static latest: StubEventSource | null = null;
  constructor() {
    super();
    StubEventSource.latest = this;
  }
  close() {}
}

function dispatchCreated(payload: Record<string, unknown>): void {
  StubEventSource.latest?.dispatchEvent(
    new MessageEvent("post.created", {
      data: JSON.stringify({
        type: "post.created",
        postId: "reply-post",
        authorId: "bob",
        authorKind: "user",
        replyToPostId: "parent-post",
        quotePostId: null,
        createdAt: Date.now(),
        ...payload,
      }),
    }),
  );
}

function parentReplyCounts(): {
  home: number | undefined;
  other: number | undefined;
  explore: number | undefined;
  market: number | undefined;
  profile: number | undefined;
  thread: number | undefined;
} {
  const s = getStoreSnapshot();
  const id = "parent-post";
  return {
    home: s.feedPosts.find((p) => p.card.id === id)?.card.replyCount,
    other: s.feedPosts.find((p) => p.card.id === "other-post")?.card.replyCount,
    explore: s.explore.posts.find((p) => p.card.id === id)?.card.replyCount,
    market: s.marketSocialPosts.find((p) => p.card.id === id)?.card.replyCount,
    profile: s.profileBundle?.posts.find((p) => p.card.id === id)?.card.replyCount,
    thread: s.activeThread?.post.card.id === id ? s.activeThread.post.card.replyCount : undefined,
  };
}

let streamDropClock = Date.now();

function dropStream(): void {
  streamDropClock += 60_000;
  vi.setSystemTime(streamDropClock);
  StubEventSource.latest?.dispatchEvent(new Event("error"));
}

const threadResponse = (raw: Record<string, unknown>, replies: Record<string, unknown>[] = []) =>
  Response.json({ post: raw, parentPost: null, ancestors: [], replies });

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.stubGlobal("fetch", vi.fn(() => Promise.resolve(Response.json({}))));
  vi.stubGlobal("EventSource", StubEventSource);
  setStoreState({
    viewer,
    route: "Home",
    feedPosts: [parentPost, otherPost],
    explore: { trending: [], articles: [], posts: [parentPost], accounts: [], actors: [], organizations: [], tags: [] },
    profileBundle,
    profileReplies: [],
    profileLikes: [],
    marketSocialPosts: [parentPost],
    activeThread: {
      post: parentPost,
      parentPost: null,
      ancestors: [],
      replies: [],
    },
  });
  reconnectRealtime();
});

afterEach(() => {
  StubEventSource.latest?.close();
  StubEventSource.latest = null;
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

const expectedReplyCounts = (count: number) => ({
  home: count,
  other: 5,
  explore: count,
  market: count,
  profile: count,
  thread: count,
});

it("sets the parent card reply count from a personalized post.created event (spec/social/posts.md, \"Story: Create and delete posts with unified replies and attribution\")", () => {
  expect(parentReplyCounts()).toEqual(expectedReplyCounts(1));
  dispatchCreated({ parentReplyCount: 2 });
  expect(parentReplyCounts()).toEqual(expectedReplyCounts(2));
  dispatchCreated({ parentReplyCount: 2 });
  expect(parentReplyCounts()).toEqual(expectedReplyCounts(2));
});

it("reloads the open thread when the live stream drops, so a reply sent during the gap shows (spec/social/posts.md, \"Story: Create and delete posts with unified replies and attribution\")", async () => {
  const missedReply = postRaw({ id: "missed-reply", authorId: "bob", authorHandle: "bob", replyToPostId: "parent-post", content: "Sent while the stream was down" });
  stubFetchUrl((url) => Promise.resolve(
    url.startsWith("/api/posts/parent-post?") ? threadResponse(parentRaw, [missedReply]) : Response.json({}),
  ));
  setStoreState({ route: "PostDetail", activePostId: "parent-post", threadSort: "popular" });
  dropStream();
  await vi.waitFor(() => {
    expect(getStoreSnapshot().activeThread?.replies.map((r) => r.card.id)).toEqual(["missed-reply"]);
  });
});

it("keeps the post the reader opened while the stream-drop refresh was loading (spec/social/posts.md, \"Story: Create and delete posts with unified replies and attribution\")", async () => {
  let releaseWorldStatus: () => void = () => {};
  const worldStatusHeld = new Promise<Response>((resolve) => {
    releaseWorldStatus = () => resolve(Response.json({ currentDay: 3, currentHour: 14, phase: "active", gameRunning: true, lastTickAt: Date.now(), activeMarketsCount: 0, totalPostsCount: 0, activeActorsCount: 5 }));
  });
  stubFetchUrl((url) => {
    if (url === "/api/world/status") return worldStatusHeld;
    if (url.startsWith("/api/posts/parent-post?")) return Promise.resolve(threadResponse(parentRaw));
    if (url.startsWith("/api/posts/other-post?")) return Promise.resolve(threadResponse(otherRaw));
    return Promise.resolve(Response.json({}));
  });
  setStoreState({ route: "PostDetail", activePostId: "parent-post", threadSort: "popular" });
  dropStream();
  await navigate("/post/other-post");
  await vi.waitFor(() => {
    expect(getStoreSnapshot().activeThread?.post.card.id).toBe("other-post");
  });
  releaseWorldStatus();
  await vi.waitFor(() => {
    expect(getStoreSnapshot().worldStatus?.currentDay).toBe(3);
  });
  await vi.waitFor(() => {
    expect(getStoreSnapshot().threadLoading).toBe(false);
  });
  const s = getStoreSnapshot();
  expect({ route: s.route, activePostId: s.activePostId, thread: s.activeThread?.post.card.id }).toEqual({
    route: "PostDetail",
    activePostId: "other-post",
    thread: "other-post",
  });
});

it("does not bump the parent count when post.created has no personalized parentReplyCount (spec/social/posts.md, \"Story: Create and delete posts with unified replies and attribution\")", () => {
  dispatchCreated({});
  expect(parentReplyCounts()).toEqual(expectedReplyCounts(1));
});

it("does not change a parent count for a top-level post.created event (spec/social/posts.md, \"Story: Create and delete posts with unified replies and attribution\")", () => {
  StubEventSource.latest?.dispatchEvent(
    new MessageEvent("post.created", {
      data: JSON.stringify({
        type: "post.created",
        postId: "new-root",
        authorId: "bob",
        authorKind: "user",
        replyToPostId: null,
        quotePostId: null,
        createdAt: Date.now(),
        parentReplyCount: 99,
      }),
    }),
  );
  expect(parentReplyCounts()).toEqual({
    home: 1,
    other: 5,
    explore: 1,
    market: 1,
    profile: 1,
    thread: 1,
  });
});
