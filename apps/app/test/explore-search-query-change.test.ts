// spec/app/navigation.md, "Story: Browse public world content without a login wall"
import { afterEach, describe, expect, it, vi } from "vitest";
import { getStoreSnapshot, setStoreState } from "../src/web/store-core.ts";
import { loadExplore } from "../src/web/store-world.ts";
import { installDeferredFetch, jsonResponse } from "./deferred-fetch.ts";
import { makeExploreSearchPayload } from "./moderation-fixtures.ts";

function post(id: string) {
  return { id, authorId: "acct-alice", authorHandle: "alice", authorDisplayName: "Alice", content: `post ${id}`, createdAt: "2026-11-27T00:00:00.000Z" };
}

function explorePayload(postId: string, handle: string) {
  return makeExploreSearchPayload(post(postId), handle);
}

function errorResponse(): Response {
  return new Response(JSON.stringify({ message: "Explore unavailable" }), {
    status: 500,
    headers: { "content-type": "application/json" },
  });
}

function exploreKey(q: string) {
  return `GET /api/explore?q=${q}&mode=game`;
}

async function loadExploreWith(pending: ReturnType<typeof installDeferredFetch>, query: string, response: Response) {
  const loading = loadExplore(query);
  pending.get(exploreKey(query))?.resolve(response);
  pending.get("GET /api/markets")?.resolve(jsonResponse({ predictions: [], perps: [] }));
  await loading;
}

async function loadAliceResults(pending: ReturnType<typeof installDeferredFetch>) {
  await loadExploreWith(pending, "alice", jsonResponse(explorePayload("alice-1", "alice")));
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("explore search query change", () => {
  it('a failed new search leaves no previous-query posts or people under the new query (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async () => {
    const pending = installDeferredFetch();
    await loadAliceResults(pending);
    await loadExploreWith(pending, "boris", errorResponse());
    const s = getStoreSnapshot();
    expect(s.exploreQuery).toBe("boris");
    expect(s.explore.posts.map((p) => p.card.id)).toEqual([]);
    expect(s.explore.accounts.map((a) => a.handle)).toEqual([]);
    expect(s.exploreLoading).toBe(false);
  });

  it('a successful new search replaces the previous query results (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async () => {
    const pending = installDeferredFetch();
    await loadAliceResults(pending);
    await loadExploreWith(pending, "boris", jsonResponse(explorePayload("boris-1", "boris")));
    const s = getStoreSnapshot();
    expect(s.exploreQuery).toBe("boris");
    expect(s.explore.posts.map((p) => p.card.id)).toEqual(["boris-1"]);
    expect(s.explore.accounts.map((a) => a.handle)).toEqual(["boris"]);
  });

  it('a failed refresh of the current query keeps its results for retry (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async () => {
    const pending = installDeferredFetch();
    await loadAliceResults(pending);
    await loadExploreWith(pending, "alice", errorResponse());
    const s = getStoreSnapshot();
    expect(s.exploreQuery).toBe("alice");
    expect(s.explore.posts.map((p) => p.card.id)).toEqual(["alice-1"]);
    expect(s.explore.accounts.map((a) => a.handle)).toEqual(["alice"]);
  });

  it('a failed first browse load sets the retry flag (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async () => {
    const pending = installDeferredFetch();
    setStoreState({
      explore: { trending: [], articles: [], posts: [], accounts: [], actors: [], organizations: [], tags: [] },
      exploreQuery: "",
      exploreLoading: false,
      exploreLoadFailed: false,
    });
    await loadExploreWith(pending, "", errorResponse());
    const s = getStoreSnapshot();
    expect(s.exploreLoadFailed).toBe(true);
    expect(s.exploreLoading).toBe(false);
  });

  it('a retry after a failed first browse load clears the retry flag (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async () => {
    const pending = installDeferredFetch();
    setStoreState({
      explore: { trending: [], articles: [], posts: [], accounts: [], actors: [], organizations: [], tags: [] },
      exploreQuery: "",
      exploreLoading: false,
      exploreLoadFailed: false,
    });
    await loadExploreWith(pending, "", errorResponse());
    expect(getStoreSnapshot().exploreLoadFailed).toBe(true);
    await loadExploreWith(pending, "", jsonResponse(explorePayload("alice-1", "alice")));
    const s = getStoreSnapshot();
    expect(s.exploreLoadFailed).toBe(false);
    expect(s.explore.posts.map((p) => p.card.id)).toEqual(["alice-1"]);
  });

  it('a failed refresh over loaded browse results leaves the retry flag unset (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async () => {
    const pending = installDeferredFetch();
    setStoreState({
      explore: { trending: [], articles: [], posts: [], accounts: [], actors: [], organizations: [], tags: [] },
      exploreQuery: "",
      exploreLoading: false,
      exploreLoadFailed: false,
    });
    await loadAliceResults(pending);
    await loadExploreWith(pending, "alice", errorResponse());
    const s = getStoreSnapshot();
    expect(s.exploreLoadFailed).toBe(false);
    expect(s.explore.posts.map((p) => p.card.id)).toEqual(["alice-1"]);
    expect(s.explore.accounts.map((a) => a.handle)).toEqual(["alice"]);
  });
});
