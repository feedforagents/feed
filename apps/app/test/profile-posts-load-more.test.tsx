// @vitest-environment happy-dom
// spec/app/navigation.md, "Story: Browse public world content without a login wall"
import { act } from "react";
import type { Root } from "react-dom/client";
import { expect, it } from "vitest";
import { getStoreSnapshot, setStoreState } from "../src/web/store-core.ts";
import { flush, installAppTestLifecycle, makeRawPost, makeRawProfileBundle, openProfileForTest } from "./app-test-helpers.tsx";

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

it.each([
  { route: "account id", key: "bob-id", identity: { id: "bob-id" } },
  { route: "org ticker", key: "BOBX", identity: { kind: "org", orgMeta: { ticker: "BOBX", orgType: "company" } } },
])('A profile opened by $route stays on screen while it refreshes (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async ({ key, identity }) => {
  const byKey = (path: string, url: URL): unknown => {
    if (path !== `/api/users/${key}`) return respond(path, url);
    const raw = respond("/api/users/bob", url) as { profile: Record<string, unknown> };
    return { ...raw, profile: { ...raw.profile, ...identity } };
  };
  const container = await openProfileForTest(opened, byKey, key);
  expect(container.textContent).toContain("Bob Builder");

  await act(() => Promise.resolve(setStoreState({ profileLoading: true })));

  expect(container.textContent).toContain("Bob Builder");
});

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
