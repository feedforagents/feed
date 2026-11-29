// spec/social/posts.md, "Story: Create and delete posts with unified replies and attribution"
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { getStoreSnapshot, setStoreState } from "../src/web/store-core.ts";
import { deletePost } from "../src/web/store-world.ts";
import { makeRawPost } from "./app-test-helpers.tsx";
import { aliceViewer, decodedPost, jsonPayload, resetWorldFeedStore } from "./moderation-fixtures.ts";

const createdAt = Date.now() - 60_000;
const alicePostRaw = makeRawPost(createdAt, { id: "alice-post-1", content: "Alice first call" });
const carolViewer = { ...aliceViewer, accountId: "carol", handle: "carol", displayName: "Carol Analyst" };

let releaseDelete: ((response: Response) => void) | null = null;
let deleteStatus = 200;

beforeEach(() => {
  releaseDelete = null;
  deleteStatus = 200;
  vi.stubGlobal("fetch", (input: RequestInfo | URL, init?: RequestInit) => {
    const url = input instanceof URL ? input.href : typeof input === "string" ? input : input.url;
    const method = init?.method ?? "GET";
    if (method === "DELETE" && url.includes("/api/posts/alice-post-1")) {
      return new Promise<Response>((resolve) => { releaseDelete = resolve; });
    }
    return Promise.resolve(jsonPayload({}, 404));
  });
  resetWorldFeedStore({
    route: "PostDetail",
    activePostId: "alice-post-1",
    feedPosts: [decodedPost(alicePostRaw)],
    statusMessage: null,
    errorMessage: null,
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function releaseDeleteReply(): void {
  releaseDelete?.(deleteStatus === 200
    ? jsonPayload({ postId: "alice-post-1", deleted: true, replyToPostId: null, parentReplyCount: null })
    : jsonPayload({ message: "Delete failed" }, deleteStatus));
}

it('does not navigate the next account away or notify it when a delete reply lands after an account switch (spec/social/posts.md, "Story: Create and delete posts with unified replies and attribution")', async () => {
  const pending = deletePost("alice-post-1");
  setStoreState({
    viewer: carolViewer,
    route: "PostDetail",
    activePostId: "alice-post-1",
    feedPosts: [decodedPost(alicePostRaw)],
    statusMessage: null,
    errorMessage: null,
  });
  releaseDeleteReply();
  const ok = await pending;

  const s = getStoreSnapshot();
  expect(ok).toBe(false);
  expect(s.viewer?.accountId).toBe("carol");
  expect(s.route).toBe("PostDetail");
  expect(s.activePostId).toBe("alice-post-1");
  expect(s.statusMessage).toBeNull();
  expect(s.errorMessage).toBeNull();
});

it('does not notify after sign-out when a delete reply lands (spec/social/posts.md, "Story: Create and delete posts with unified replies and attribution")', async () => {
  const pending = deletePost("alice-post-1");
  setStoreState({ viewer: null, route: "Home", activePostId: null, feedPosts: [], statusMessage: null, errorMessage: null });
  releaseDeleteReply();
  const ok = await pending;

  const s = getStoreSnapshot();
  expect(ok).toBe(false);
  expect(s.statusMessage).toBeNull();
  expect(s.errorMessage).toBeNull();
});

it('does not show the previous account delete failure to the next account (spec/social/posts.md, "Story: Create and delete posts with unified replies and attribution")', async () => {
  deleteStatus = 500;
  const pending = deletePost("alice-post-1");
  setStoreState({ viewer: carolViewer, statusMessage: null, errorMessage: null });
  releaseDeleteReply();
  const ok = await pending;

  const s = getStoreSnapshot();
  expect(ok).toBe(false);
  expect(s.errorMessage).toBeNull();
});

it('still removes the post and leaves the detail view for the deleting account (spec/social/posts.md, "Story: Create and delete posts with unified replies and attribution")', async () => {
  const pending = deletePost("alice-post-1");
  releaseDeleteReply();
  const ok = await pending;

  const s = getStoreSnapshot();
  expect(ok).toBe(true);
  expect(s.feedPosts.map((p) => p.card.id)).toEqual([]);
  expect(s.route).toBe("Home");
  expect(s.activePostId).toBeNull();
  expect(s.statusMessage).toBe("Post deleted.");
});
