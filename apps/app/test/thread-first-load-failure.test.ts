// @vitest-environment happy-dom
// spec/app/navigation.md, "Story: Browse public world content without a login wall"
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { getStoreSnapshot } from "../src/web/store-core.ts";
import { openThread } from "../src/web/store-world.ts";
import { jsonPayload, postRaw, resetWorldFeedStore, stubFetchUrl } from "./moderation-fixtures.ts";

let threadStatus = 200;
let threadEmpty = false;

beforeEach(() => {
  threadStatus = 200;
  threadEmpty = false;
  stubFetchUrl((url) => {
    if (url.includes("/api/posts/post-1?")) {
      if (threadStatus !== 200) {
        return Promise.resolve(jsonPayload({ message: threadStatus === 404 ? "Post not found" : "Thread failed" }, threadStatus));
      }
      if (threadEmpty) return Promise.resolve(jsonPayload({}));
      return Promise.resolve(jsonPayload({
        post: postRaw({ id: "post-1" }),
        parentPost: null,
        ancestors: [],
        replies: [],
      }));
    }
    return Promise.resolve(jsonPayload({}));
  });
  resetWorldFeedStore({
    route: "PostDetail",
    activeThread: null,
    activePostId: null,
    threadLoading: false,
    errorMessage: null,
    toasts: [],
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

it("marks a failed first thread load as a load failure instead of a missing post (spec/app/navigation.md, \"Story: Browse public world content without a login wall\")", async () => {
  threadStatus = 500;
  await openThread("post-1");
  const s = getStoreSnapshot();
  expect(s.activeThread).toBeNull();
  expect(s.threadLoadFailed).toBe(true);
  expect(s.errorMessage).toBe("Thread failed");
});

it("keeps a missing post as not-found, not a load failure (spec/app/navigation.md, \"Story: Browse public world content without a login wall\")", async () => {
  threadStatus = 404;
  await openThread("post-1");
  const s = getStoreSnapshot();
  expect(s.activeThread).toBeNull();
  expect(s.threadLoadFailed).toBe(false);
});

it.each([
  { answer: "a 404", status: 404, empty: false },
  { answer: "an OK answer with no thread", status: 200, empty: true },
])("drops the shown thread when a refresh gets $answer (spec/social/posts.md, \"Story: Create and delete posts with unified replies and attribution\")", async ({ status, empty }) => {
  await openThread("post-1");
  expect(getStoreSnapshot().activeThread?.post.card.id).toBe("post-1");
  threadStatus = status;
  threadEmpty = empty;
  await openThread("post-1", "newest");
  expect(getStoreSnapshot()).toMatchObject({ activeThread: null, threadLoadFailed: false, errorMessage: "Post not found" });
});

it("clears the load failure when a retry succeeds (spec/app/navigation.md, \"Story: Browse public world content without a login wall\")", async () => {
  threadStatus = 500;
  await openThread("post-1");
  expect(getStoreSnapshot().threadLoadFailed).toBe(true);
  threadStatus = 200;
  await openThread("post-1");
  const s = getStoreSnapshot();
  expect(s.activeThread?.post.card.id).toBe("post-1");
  expect(s.threadLoadFailed).toBe(false);
});
