// spec/app/navigation.md, "Story: Browse public world content without a login wall"
import { afterEach, expect, it, vi } from "vitest";
import { getStoreSnapshot, setStoreState } from "../src/web/store-core.ts";
import { loadProfile } from "../src/web/store-world.ts";
import { aliceViewer, makeProfileBundle, resetModerationStore, stubFetchUrl } from "./moderation-fixtures.ts";

function openProfileRoute(handle: string) {
  setStoreState({
    viewer: aliceViewer,
    route: "Profile",
    profileHandle: handle,
    profileBundle: null,
    profileLoading: false,
    profileLoadFailed: false,
    errorMessage: null,
    toasts: [],
  });
}

function rawBobBundle() {
  return {
    profile: {
      id: "bob",
      kind: "user",
      handle: "bob",
      displayName: "Bob Trader",
      bio: "",
      avatarUrl: null,
      bannerUrl: null,
      createdAt: Date.now() - 60_000,
      followersCount: 6,
      followingCount: 4,
      postsCount: 0,
      viewerFollows: false,
      viewerFollowedBy: false,
      viewerBlocks: false,
      viewerBlockedBy: false,
      viewerMutes: false,
      isParody: false,
    },
    posts: [],
    nextCursor: null,
    positions: { predictionPositions: [], perpPositions: [] },
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
  resetModerationStore();
  setStoreState({ profileBundle: null, profileHandle: null, profileLoading: false, profileLoadFailed: false, errorMessage: null, toasts: [] });
});

it('A failed first profile load is marked as a load failure instead of a missing profile (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async () => {
  openProfileRoute("bob");
  stubFetchUrl(() => Promise.resolve(Response.json({ message: "Profile unavailable" }, { status: 500 })));

  await loadProfile("bob");

  const s = getStoreSnapshot();
  expect(s.profileBundle).toBeNull();
  expect(s.profileLoading).toBe(false);
  expect(s.profileLoadFailed).toBe(true);
  expect(s.errorMessage).toBe("Profile unavailable");
});

it('A 404 first profile load stays a genuine not-found, not a load failure (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async () => {
  openProfileRoute("ghost");
  stubFetchUrl(() => Promise.resolve(Response.json({ message: "Not found" }, { status: 404 })));

  await loadProfile("ghost");

  const s = getStoreSnapshot();
  expect(s.profileBundle).toBeNull();
  expect(s.profileLoadFailed).toBe(false);
});

it('Retrying after a failed first profile load clears the failure and shows the profile (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async () => {
  openProfileRoute("bob");
  let calls = 0;
  stubFetchUrl(() => {
    calls += 1;
    if (calls === 1) return Promise.resolve(Response.json({ message: "Profile unavailable" }, { status: 500 }));
    return Promise.resolve(Response.json(rawBobBundle()));
  });

  await loadProfile("bob");
  expect(getStoreSnapshot().profileLoadFailed).toBe(true);

  await loadProfile("bob");

  const s = getStoreSnapshot();
  expect(s.profileLoadFailed).toBe(false);
  expect(s.profileBundle?.summary.handle).toBe("bob");
});

it.each([
  { route: "handle", key: "bob", identity: {} },
  { route: "account id", key: "bob-id", identity: { id: "bob-id" } },
  { route: "org ticker", key: "BOBX", identity: { orgMeta: { ticker: "BOBX", orgType: "company" } } },
])('A failed refresh of the displayed profile opened by $route keeps it and is not a first-load failure (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async ({ key, identity }) => {
  openProfileRoute(key);
  setStoreState({ profileBundle: { ...makeProfileBundle("bob", "Bob Trader", 6, 4, false), ...identity } });
  stubFetchUrl(() => Promise.resolve(Response.json({ message: "Profile unavailable" }, { status: 500 })));

  await loadProfile(key);

  const s = getStoreSnapshot();
  expect(s.profileBundle?.summary.handle).toBe("bob");
  expect(s.profileLoadFailed).toBe(false);
  expect(s.errorMessage).toBe("Profile unavailable");
});
