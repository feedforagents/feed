// @vitest-environment happy-dom
// spec/social/posts.md, "Story: Create and delete posts with unified replies and attribution"
import { act } from "react";
import type { Root } from "react-dom/client";
import { expect, it, vi } from "vitest";
import { reconnectRealtime } from "../src/web/store.ts";
import { eventSources, findButtonByText, flush, installAppTestLifecycle, installMockNetwork, makeRawPost, mountApp } from "./app-test-helpers.tsx";

const opened: Root[] = [];
installAppTestLifecycle(opened);

it('Counts one organization post once in the new-post banner (spec/social/posts.md, "Story: Create and delete posts with unified replies and attribution")', async () => {
  const stale = makeRawPost(Date.now() - 1000, { id: "seed-old", content: "First neighborhood update" });
  installMockNetwork(path => {
    if (path === "/api/auth/me") return { authenticated: false, viewer: null };
    if (path === "/api/feed") return { items: [stale], nextCursor: null };
    return undefined;
  });

  await mountApp(opened);
  await flush();
  act(() => reconnectRealtime());
  await flush();
  const stream = eventSources.at(-1);
  if (!stream) throw new Error("No simulated local event stream");
  vi.stubGlobal("scrollY", 240);

  // The two frames the server streamed for one organization tick post before this fix.
  await act(() => stream.dispatchEvent(new MessageEvent("post.created", {
    data: JSON.stringify({
      type: "post.created",
      postId: "org-post-1",
      authorId: "org-bloombairg",
      authorKind: "org",
      replyToPostId: null,
      quotePostId: null,
      quoteAuthorId: null,
      createdAt: Date.now(),
    }),
  })));
  await act(() => stream.dispatchEvent(new MessageEvent("org.posted", {
    data: JSON.stringify({ type: "org.posted", organizationId: "org-bloombairg", ticker: "BLOOM" }),
  })));
  await flush();

  expect(findButtonByText("Show 1 new post")).toBeDefined();
  expect(document.body.textContent).not.toContain("Show 2 new posts");
});
