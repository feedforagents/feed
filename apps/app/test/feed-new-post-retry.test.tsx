// @vitest-environment happy-dom
import { act } from "react";
import type { Root } from "react-dom/client";
import { expect, it, vi } from "vitest";
import { reconnectRealtime } from "../src/web/store.ts";
import { eventSources, findButtonByText, flush, installAppTestLifecycle, installMockNetwork, makeRawPost, mountApp } from "./app-test-helpers.tsx";

const opened: Root[] = [];
installAppTestLifecycle(opened);

const stalePost = () => makeRawPost(Date.now() - 1000, { id: "seed-old", content: "First neighborhood update" });

async function openScrolledFeedStream(feed: () => unknown) {
  installMockNetwork(path => {
    if (path === "/api/auth/me") return { authenticated: false, viewer: null };
    if (path !== "/api/feed") return undefined;
    return feed();
  });

  await mountApp(opened);
  await flush();
  expect(document.body.textContent).toContain("First neighborhood update");

  act(() => reconnectRealtime());
  await flush();
  const stream = eventSources.at(-1);
  if (!stream) throw new Error("No simulated local event stream");
  vi.stubGlobal("scrollY", 240);
  return stream;
}

it('Keeps new Feed posts reachable after a failed refresh (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async () => {
  const stale = stalePost();
  const fresh = makeRawPost(Date.now(), { id: "seed-new", content: "New neighborhood update" });
  const label = "Show 1 new post";
  let requests = 0;
  let phase: "initial" | "offline" | "recovered" = "initial";

  const stream = await openScrolledFeedStream(() => {
    requests += 1;
    if (phase === "offline") return Response.json({ message: "Temporary refresh failure" }, { status: 503 });
    return { items: phase === "recovered" ? [fresh, stale] : [stale], nextCursor: null };
  });
  await act(() => stream.dispatchEvent(new MessageEvent("post.created", {
    data: JSON.stringify({ type: "post.created", postId: "seed-new" }),
  })));

  const showNew = findButtonByText(label);
  expect(showNew).toBeDefined();
  phase = "offline";
  const before = requests;
  await act(() => Promise.resolve(showNew?.click()));
  await flush();
  expect(requests).toBe(before + 1);
  expect(document.body.textContent).toContain("First neighborhood update");
  expect(document.body.textContent).not.toContain("New neighborhood update");

  const retry = findButtonByText(label);
  expect(retry, "The retry control remains after the refresh has failed").toBeDefined();
  expect(retry?.disabled).toBe(false);
  phase = "recovered";
  await act(() => Promise.resolve(retry?.click()));
  await flush();
  expect(requests).toBe(before + 2);
  expect(document.body.textContent).toContain("New neighborhood update");
  expect(findButtonByText(label)).toBeUndefined();
});

it('Counts one organization post once in the new-post banner (spec/social/posts.md, "Story: Create and delete posts with unified replies and attribution")', async () => {
  const stale = stalePost();
  const stream = await openScrolledFeedStream(() => ({ items: [stale], nextCursor: null }));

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
