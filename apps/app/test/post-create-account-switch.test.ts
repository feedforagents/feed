// spec/social/posts.md, "Story: Create and delete posts with unified replies and attribution"
// spec/app/navigation.md, "Story: Browse public world content without a login wall"
import { afterEach, describe, expect, it, vi } from "vitest";
import { hydrateAuth, logout } from "../src/web/store-auth.ts";
import { getStoreSnapshot, setStoreState } from "../src/web/store-core.ts";
import { createPost } from "../src/web/store-world.ts";
import { installDeferredFetchQueue, jsonResponse } from "./deferred-fetch.ts";
import { aliceViewer, postRaw, resetReplyThreadStore, resetWorldFeedStore } from "./moderation-fixtures.ts";

const bobViewer = { ...aliceViewer, accountId: "bob", handle: "bob", displayName: "Bob Trader" };
const aliceNewPostRaw = postRaw({
  id: "alice-new-post",
  authorId: "alice",
  authorHandle: "alice",
  authorDisplayName: "Alice Player",
  content: "Alice fresh post",
});

async function settle(): Promise<void> {
  for (let i = 0; i < 30; i += 1) {
    await Promise.resolve();
  }
}

type Queue = ReturnType<typeof installDeferredFetchQueue>;

async function signOut(queue: Queue): Promise<void> {
  const signingOut = logout();
  queue.resolveOldest("POST /api/auth/logout", jsonResponse({}));
  await settle();
  queue.resolveOldest("GET /api/feed?tab=latest&mode=game", jsonResponse({ items: [], nextCursor: null }));
  await signingOut;
  await settle();
}

async function landPostSuccess(queue: Queue, creating: ReturnType<typeof createPost>) {
  queue.resolveOldest("POST /api/posts", jsonResponse(aliceNewPostRaw));
  const result = await creating;
  await settle();
  return { result, s: getStoreSnapshot() };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("post creation replies that land after the account session ends", () => {
  it("a post success in flight at sign-out does not pin the signed-out account post or replace the signed-out notice", async () => {
    const queue = installDeferredFetchQueue();
    resetWorldFeedStore({});
    const creating = createPost("Alice fresh post");
    await settle();
    await signOut(queue);
    expect(getStoreSnapshot().viewer).toBeNull();
    const { result, s } = await landPostSuccess(queue, creating);
    expect(result.kind).toBe("published");
    expect(s.feedPosts).toEqual([]);
    expect(s.statusMessage).toBe("Signed out.");
    expect(s.toasts.some((t) => t.message === "Post published.")).toBe(false);
  });

  it("a post success in flight at an account switch does not write into the new account feed", async () => {
    const queue = installDeferredFetchQueue();
    resetWorldFeedStore({});
    const creating = createPost("Alice fresh post");
    await settle();
    await signOut(queue);
    setStoreState({ viewer: bobViewer, feedPosts: [], statusMessage: null, toasts: [] });
    queue.resolveOldest("POST /api/posts", jsonResponse(aliceNewPostRaw));
    await creating;
    await settle();
    const s = getStoreSnapshot();
    expect(s.viewer?.accountId).toBe("bob");
    expect(s.feedPosts).toEqual([]);
    expect(s.statusMessage).toBeNull();
    expect(s.toasts.some((t) => t.message === "Post published.")).toBe(false);
  });

  it("a reply success in flight at sign-out does not clear the reply draft or replace the signed-out notice", async () => {
    const queue = installDeferredFetchQueue();
    resetReplyThreadStore();
    const creating = createPost("Fresh reply", { replyToPostId: "post-1" });
    await settle();
    await signOut(queue);
    queue.resolveOldest(
      "POST /api/posts",
      jsonResponse(postRaw({ id: "reply-new", authorId: "alice", authorHandle: "alice", replyToPostId: "post-1", content: "Fresh reply" })),
    );
    await settle();
    queue.resolveOldest("GET /api/feed?tab=latest&mode=game", jsonResponse({ items: [], nextCursor: null }));
    await creating;
    await settle();
    const s = getStoreSnapshot();
    expect(s.viewer).toBeNull();
    expect(s.postedReplyClear).toBeNull();
    expect(s.statusMessage).toBe("Signed out.");
    expect(s.toasts.some((t) => t.message === "Reply posted.")).toBe(false);
  });

  it.each([
    { transition: "sign-out", signBackIn: false },
    { transition: "signing back into the same account", signBackIn: true },
  ])("a post failure from the ended session stays silent after $transition", async ({ signBackIn }) => {
    const queue = installDeferredFetchQueue();
    resetWorldFeedStore({});
    const creating = createPost("Alice fresh post");
    await settle();
    await signOut(queue);
    if (signBackIn) {
      const signingIn = hydrateAuth();
      queue.resolveOldest("GET /api/auth/me", jsonResponse({ authenticated: true, viewer: aliceViewer }));
      await signingIn;
    }
    queue.resolveOldest("POST /api/posts", jsonResponse({ message: "Rate limited" }, 429));
    const result = await creating;
    await settle();
    const s = getStoreSnapshot();
    expect({
      result: result.kind,
      accountId: s.viewer?.accountId ?? null,
      error: s.errorMessage,
      hasRateLimitToast: s.toasts.some((t) => t.tone === "destructive" && t.message === "Rate limited"),
    }).toEqual({ result: "failed", accountId: signBackIn ? aliceViewer.accountId : null, error: null, hasRateLimitToast: false });
  });

  it("a post success that lands after the same account signs in again still lands at the top of the feed with its notice", async () => {
    const queue = installDeferredFetchQueue();
    resetWorldFeedStore({});
    const creating = createPost("Alice fresh post");
    await settle();
    await signOut(queue);
    setStoreState({ viewer: aliceViewer, feedPosts: [], statusMessage: null, toasts: [] });
    const { result, s } = await landPostSuccess(queue, creating);
    expect(result.kind).toBe("published");
    expect(s.viewer?.accountId).toBe("alice");
    expect(s.feedPosts.map((p) => p.card.id)).toEqual(["alice-new-post"]);
    expect(s.statusMessage).toBe("Post published.");
  });

  it("a post success for the current account still lands at the top of the feed with its notice", async () => {
    const queue = installDeferredFetchQueue();
    resetWorldFeedStore({});
    const creating = createPost("Alice fresh post");
    await settle();
    const { result, s } = await landPostSuccess(queue, creating);
    expect(result.kind).toBe("published");
    expect(s.feedPosts.map((p) => p.card.id)).toEqual(["alice-new-post"]);
    expect(s.statusMessage).toBe("Post published.");
  });
});
