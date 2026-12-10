// @vitest-environment happy-dom
// spec/app/navigation.md, "Story: Browse public world content without a login wall"
import { act } from "react";
import type { Root } from "react-dom/client";
import { expect, it, vi } from "vitest";
import { reconnectRealtime } from "../src/web/store.ts";
import { getStoreSnapshot, setStoreState } from "../src/web/store-core.ts";
import {
  eventSources,
  flush,
  installAppTestLifecycle,
  makeRawPost,
  makeRawProfileBundle,
  openProfileForTest,
  requestUrl,
} from "./app-test-helpers.tsx";

const opened: Root[] = [];

installAppTestLifecycle(opened, () => {
  setStoreState({ viewer: null, route: "Home", profileBundle: null, profileHandle: null, profileLoadingMore: false });
});

const createdAt = Date.now() - 60_000;

function replyPost(id: string, content: string): Record<string, unknown> {
  return makeRawPost(createdAt, {
    id,
    authorId: "carol",
    authorHandle: "carol",
    authorDisplayName: "Carol Analyst",
    content,
    replyToPostId: "parent-post",
    repostedByHandle: "bob",
    repostedByName: "Bob Builder",
  });
}

function respond(path: string, url: URL): unknown {
  if (path === "/api/auth/me") return { authenticated: false };
  if (path === "/api/users/bob") {
    if (url.searchParams.get("cursor")) {
      return {
        ...makeRawProfileBundle({
          handle: "bob",
          displayName: "Bob Builder",
          createdAt,
          postsCount: 3,
          posts: [
            makeRawPost(createdAt, {
              id: "bob-older",
              authorId: "bob",
              authorHandle: "bob",
              authorDisplayName: "Bob Builder",
              content: "Bob older top-level post",
            }),
          ],
        }),
        nextCursor: null,
      };
    }
    return {
      ...makeRawProfileBundle({
        handle: "bob",
        displayName: "Bob Builder",
        createdAt,
        postsCount: 3,
        posts: [replyPost("reply-1", "Carol reply one"), replyPost("reply-2", "Carol reply two")],
      }),
      nextCursor: "bob-cursor-1",
    };
  }
  return undefined;
}

function loadMoreButton(container: HTMLElement): HTMLButtonElement | undefined {
  return [...container.querySelectorAll<HTMLButtonElement>("button")].find((button) =>
    button.textContent?.trim() === "Load more",
  );
}

it('Profile Posts Load more stays reachable when the first page holds only reposted replies (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async () => {
  const container = await openProfileForTest(opened, respond);

  expect(getStoreSnapshot().profileBundle?.postsNextCursor).toBe("bob-cursor-1");
  expect(container.textContent).not.toContain("No posts yet");

  const button = loadMoreButton(container);
  expect(button).toBeDefined();

  await act(() => Promise.resolve(button?.click()));
  await flush();

  expect(container.textContent).toContain("Bob older top-level post");
  expect(getStoreSnapshot().profileBundle?.postsNextCursor).toBeNull();
  expect(loadMoreButton(container)).toBeUndefined();
});

function danaPost(id: string, content: string): Record<string, unknown> {
  return makeRawPost(createdAt, { id, authorId: "dana", authorHandle: "dana", authorDisplayName: "Dana Writer", content });
}

function respondDana(path: string, url: URL): unknown {
  if (path === "/api/auth/me") return { authenticated: false };
  if (path !== "/api/users/dana") return undefined;
  const olderPage = url.searchParams.get("cursor") === "dana-cursor-1";
  return {
    ...makeRawProfileBundle({
      handle: "dana",
      displayName: "Dana Writer",
      createdAt,
      postsCount: 3,
      posts: olderPage ? [danaPost("dana-3", "Dana oldest post")] : [danaPost("dana-1", "Dana newest post"), danaPost("dana-2", "Dana middle post")],
    }),
    nextCursor: olderPage ? null : "dana-cursor-1",
  };
}

async function sendLiveMarketEvent(): Promise<void> {
  reconnectRealtime();
  await act(() => Promise.resolve(eventSources.at(-1)?.dispatchEvent(new MessageEvent("market.spot", {
    data: JSON.stringify({ type: "market.spot", actorId: "trader", ticker: "AI16Z", side: "buy" }),
  }))));
  await flush();
}

it('a live market event on a profile keeps the posts Load more already added (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async () => {
  const container = await openProfileForTest(opened, respondDana, "dana");
  await act(() => Promise.resolve(loadMoreButton(container)?.click()));
  await flush();
  expect(container.textContent).toContain("Dana oldest post");

  await sendLiveMarketEvent();

  expect(container.textContent).toContain("Dana oldest post");
  expect(getStoreSnapshot().profileBundle?.posts.map((post) => post.card.id)).toEqual(["dana-1", "dana-2", "dana-3"]);
  expect(getStoreSnapshot().profileBundle?.postsNextCursor).toBeNull();
  expect(loadMoreButton(container)).toBeUndefined();
});

it('a live market event during Load more does not drop the older page (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async () => {
  const container = await openProfileForTest(opened, respondDana, "dana");
  const mockFetch = globalThis.fetch;
  let releaseOlderPage = () => {};
  const olderPageHeld = new Promise<void>((resolve) => {
    releaseOlderPage = resolve;
  });
  vi.stubGlobal("fetch", (input: RequestInfo | URL, init?: RequestInit) =>
    requestUrl(input).searchParams.has("cursor") ? olderPageHeld.then(() => mockFetch(input, init)) : mockFetch(input, init));

  await act(() => Promise.resolve(loadMoreButton(container)?.click()));
  await sendLiveMarketEvent();
  releaseOlderPage();
  await flush();

  expect(container.textContent).toContain("Dana oldest post");
  expect(getStoreSnapshot().profileLoadingMore).toBe(false);
  expect(loadMoreButton(container)).toBeUndefined();
});
