// spec/app/navigation.md, "Story: Browse public world content without a login wall"
import { afterEach, describe, expect, it, vi } from "vitest";
import { getStoreSnapshot, setStoreState } from "../src/web/store-core.ts";
import { loadTrendingTag } from "../src/web/store-world.ts";
import { reconnectRealtime } from "../src/web/store.ts";
import { eventSources, installStubEventSource } from "./app-test-helpers.tsx";
import { makeExploreSearchPayload, stubFetchUrl } from "./moderation-fixtures.ts";

const deletedPostIds = new Set<string>();
const tagRequests: string[] = [];
let worldStatusGate: Promise<void> = Promise.resolve();
let trendingGate: Promise<void> = Promise.resolve();

function post(id: string, content: string) {
  return { id, authorId: "acct-alice", authorHandle: "alice", authorDisplayName: "Alice", content, createdAt: "2026-11-28T00:00:00.000Z" };
}

function trendingResponse(tag: string, postId: string) {
  const posts = deletedPostIds.has(postId) ? [] : [post(postId, `Plant swap #${tag}`)];
  return Promise.resolve(Response.json({ tag, posts }));
}

function searchResponse(postId: string, handle: string) {
  return Promise.resolve(Response.json(makeExploreSearchPayload(post(postId, "Private gardens open Tuesday"), handle)));
}

function errorResponse(message: string) {
  return Promise.resolve(Response.json({ message }, { status: 500 }));
}

function stubTagLoads(failingTags: ReadonlySet<string>) {
  stubFetchUrl((url) => {
    if (url.startsWith("/api/world/status")) return worldStatusGate.then(() => Response.json({}));
    const trending = /\/api\/trending\/([^?]+)/.exec(url);
    if (trending?.[1]) {
      const tag = decodeURIComponent(trending[1]);
      tagRequests.push(tag);
      return trendingGate.then(() => (failingTags.has(tag) ? errorResponse("Trending unavailable") : trendingResponse(tag, `${tag}-1`)));
    }
    const explore = /\/api\/explore\?q=([^&]*)/.exec(url);
    if (explore) {
      const q = decodeURIComponent(explore[1] ?? "");
      return searchResponse(`untagged-${q}`, q);
    }
    return Promise.resolve(Response.json({ predictions: [], perps: [] }));
  });
}

function expectTagView(tag: string | null, postIds: ReadonlyArray<string>, errorMessage: string | null) {
  const s = getStoreSnapshot();
  expect(s.activeTrendingTag).toBe(tag);
  expect(s.explore.posts.map((p) => p.card.id)).toEqual(postIds);
  expect(s.explore.accounts.map((a) => a.handle)).toEqual([]);
  expect(s.exploreLoading).toBe(false);
  expect(s.errorMessage).toBe(errorMessage);
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
  deletedPostIds.clear();
  tagRequests.length = 0;
  worldStatusGate = Promise.resolve();
  trendingGate = Promise.resolve();
  eventSources.length = 0;
  setStoreState({
    route: "Home",
    activeTrendingTag: null,
    exploreQuery: "",
    explore: { trending: [], articles: [], posts: [], accounts: [], actors: [], organizations: [], tags: [] },
    exploreLoading: false,
    errorMessage: null,
    toasts: [],
  });
});

describe("trending tag load failure", () => {
  it('a failed trending tag load shows no search posts or people under the tag (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async () => {
    stubTagLoads(new Set(["gardens"]));
    await loadTrendingTag("gardens");
    expectTagView("gardens", [], "Trending unavailable");
  });

  it('a failed switch to another tag drops the previous tag posts (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async () => {
    stubTagLoads(new Set(["orchards"]));
    await loadTrendingTag("gardens");
    await loadTrendingTag("orchards");
    expectTagView("orchards", [], "Trending unavailable");
  });

  it.each([
    { view: "stays on the tag", hour: 1, openDuringRefresh: null, leaveTo: null, tagFails: false, tag: "gardens", postIds: [], gardensLoads: 2 },
    { view: "opens another tag during the refresh", hour: 2, openDuringRefresh: "orchards", leaveTo: null, tagFails: false, tag: "orchards", postIds: ["orchards-1"], gardensLoads: 1 },
    { view: "goes Home while the tag reload fails", hour: 3, openDuringRefresh: null, leaveTo: "Home", tagFails: true, tag: null, postIds: ["gardens-1"], gardensLoads: 2 },
    { view: "opens a post while the tag reload runs", hour: 4, openDuringRefresh: null, leaveTo: "PostDetail", tagFails: false, tag: null, postIds: ["gardens-1"], gardensLoads: 2 },
  ] as const)('a dropped live connection reloads the open tag only while the viewer $view (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async ({ hour, openDuringRefresh, leaveTo, tagFails, tag, postIds, gardensLoads }) => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(Date.UTC(2026, 11, 18, hour));
    const failingTags = new Set<string>();
    stubTagLoads(failingTags);
    installStubEventSource(eventSources);
    setStoreState({ route: "Explore" });
    await loadTrendingTag("gardens");
    reconnectRealtime();
    deletedPostIds.add("gardens-1");
    if (tagFails) failingTags.add("gardens");
    let releaseWorldStatus = () => {};
    worldStatusGate = new Promise((resolve) => { releaseWorldStatus = resolve; });
    let releaseTrending = () => {};
    if (leaveTo) trendingGate = new Promise((resolve) => { releaseTrending = resolve; });
    eventSources.at(-1)?.dispatchEvent(new Event("error"));
    if (openDuringRefresh) await loadTrendingTag(openDuringRefresh);
    releaseWorldStatus();
    if (leaveTo) {
      await vi.waitFor(() => expect(tagRequests).toHaveLength(2));
      setStoreState({ route: leaveTo, activeTrendingTag: null });
      releaseTrending();
    }
    await vi.waitFor(() => expectTagView(tag, postIds, null));
    for (let i = 0; i < 50; i += 1) await Promise.resolve();
    expectTagView(tag, postIds, null);
    expect(tagRequests.filter((t) => t === "gardens")).toHaveLength(gardensLoads);
  });

  it('a successful trending tag load shows only the tag posts (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async () => {
    stubTagLoads(new Set());
    await loadTrendingTag("gardens");
    expectTagView("gardens", ["gardens-1"], null);
  });

  it('a failed reload of the current tag keeps its posts and reports the failure (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async () => {
    const failingTags = new Set<string>();
    stubTagLoads(failingTags);
    await loadTrendingTag("gardens");
    failingTags.add("gardens");
    await loadTrendingTag("gardens");
    expectTagView("gardens", ["gardens-1"], "Trending unavailable");
  });
});
