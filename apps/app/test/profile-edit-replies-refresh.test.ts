// @vitest-environment happy-dom
// spec/social/posts.md, "Story: Create and delete posts with unified replies and attribution"
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { getStoreSnapshot, setStoreState } from "../src/web/store-core.ts";
import { loadProfileLikes, updateOwnProfile } from "../src/web/store-world.ts";
import type { AppPost, AppProfileBundle } from "../src/web/types.ts";
import { makeViewerSession } from "./app-test-helpers.tsx";

function ownPost(id: string, displayName: string, replyToPostId: string | null, avatarUrl?: string, handle = "alice"): AppPost {
  return {
    card: {
      id,
      authorDisplayName: displayName,
      ...(avatarUrl ? { authorAvatarUrl: avatarUrl } : {}),
      authorHandle: handle,
      isNpcParody: false,
      createdAt: "1970-01-01T00:00:00.001Z",
      content: "hello",
      likeCount: 0,
      replyCount: 0,
      repostCount: 0,
      liked: false,
      reposted: false,
      isFollowingAuthor: false,
    },
    authorId: handle,
    authorKind: "user",
    replyToPostId,
    marketId: null,
    ticker: null,
    createdAtMs: 1,
  };
}

function ownBundle(displayName: string): AppProfileBundle {
  return {
    id: "alice",
    kind: "user",
    postsCount: 2,
    createdAtMs: 0,
    actorMeta: null,
    orgMeta: null,
    viewerFollowedBy: false,
    viewerBlockedBy: false,
    tradeCount: null,
    openPositionCount: null,
    posts: [ownPost("post-1", displayName, null), ownPost("reply-1", displayName, "post-0")],
    postsNextCursor: null,
    positions: [],
    summary: {
      displayName,
      handle: "alice",
      followersCount: 0,
      followingCount: 0,
      isFollowing: false,
      isMuted: false,
      isBlocked: false,
      isOwnProfile: true,
    },
  };
}

function bobBundle(): AppProfileBundle {
  const bundle = ownBundle("Bob Player");
  return {
    ...bundle,
    id: "bob",
    posts: [],
    summary: { ...bundle.summary, displayName: "Bob Player", handle: "bob", isOwnProfile: false },
  };
}

function postPayload(id: string, displayName: string, replyToPostId: string | null, avatarUrl: string | null = null) {
  return {
    id,
    authorId: "alice",
    authorHandle: "alice",
    authorDisplayName: displayName,
    authorAvatarUrl: avatarUrl,
    content: "hello",
    createdAt: 1,
    replyToPostId,
  };
}

function profilePayload(displayName: string) {
  return {
    profile: {
      id: "alice",
      handle: "alice",
      displayName,
      avatarUrl: null,
      postsCount: 2,
      followersCount: 0,
      followingCount: 0,
    },
    posts: [postPayload("post-1", displayName, null), postPayload("reply-1", displayName, "post-0")],
    positions: [],
  };
}

function repliesPayload(displayName: string) {
  return { items: [postPayload("reply-1", displayName, "post-0")], nextCursor: null };
}

function stubFetch(handler: (url: URL, init?: RequestInit) => Promise<Response>): void {
  vi.stubGlobal(
    "fetch",
    vi.fn((input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
      const raw = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
      return handler(new URL(raw, "http://localhost"), init);
    }),
  );
}

beforeEach(() => {
  stubFetch((url, init) => {
      if (url.pathname === "/api/users/me" && init?.method === "PATCH")
        return Promise.resolve(Response.json({ displayName: "Alice Renamed", bio: "", avatarUrl: null, bannerUrl: null }));
      if (url.pathname === "/api/users/alice") return Promise.resolve(Response.json(profilePayload("Alice Renamed")));
      if (url.pathname === "/api/posts" && url.searchParams.get("filter") === "replies")
        return Promise.resolve(Response.json(repliesPayload("Alice Renamed")));
      if (url.pathname === "/api/users/alice/likes")
        return Promise.resolve(Response.json({
          items: [postPayload("liked-1", "Alice Renamed", null, "https://example.com/new-avatar.png")],
          nextCursor: null,
        }));
      return Promise.resolve(Response.json({}, { status: 404 }));
  });
  setStoreState({
    viewer: makeViewerSession({ displayName: "Alice Player" }),
    route: "Profile",
    profileHandle: "alice",
    profileBundle: ownBundle("Alice Player"),
    profileReplies: [ownPost("reply-1", "Alice Player", "post-0")],
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

it("saving a new display name on the own profile refreshes the already-loaded replies list (spec/social/posts.md, \"Story: Create and delete posts with unified replies and attribution\")", async () => {
  const ok = await updateOwnProfile({ displayName: "Alice Renamed" });
  expect(ok).toBe(true);

  const afterSave = getStoreSnapshot();
  expect(afterSave.profileBundle?.summary.displayName).toBe("Alice Renamed");
  expect(afterSave.profileReplies[0]?.card.authorDisplayName).toBe("Alice Renamed");
});

it("saving a new display name and avatar on the own profile refreshes the already-loaded likes list (spec/social/posts.md, \"Story: Create and delete posts with unified replies and attribution\")", async () => {
  setStoreState({
    profileLikes: [ownPost("liked-1", "Alice Player", null, "https://example.com/old-avatar.png")],
  });

  const ok = await updateOwnProfile({
    displayName: "Alice Renamed",
    avatarUrl: "https://example.com/new-avatar.png",
  });
  expect(ok).toBe(true);

  const afterSave = getStoreSnapshot();
  expect(afterSave.profileBundle?.summary.displayName).toBe("Alice Renamed");
  expect(afterSave.profileLikes[0]?.card.authorDisplayName).toBe("Alice Renamed");
  expect(afterSave.profileLikes[0]?.card.authorAvatarUrl).toBe("https://example.com/new-avatar.png");
});

it("saving a profile edit does not refresh the viewer's replies or likes after navigating to another profile while the profile reload is in flight (spec/social/posts.md, \"Story: Create and delete posts with unified replies and attribution\")", async () => {
  const requested: string[] = [];
  let resolveAliceProfile: (response: Response) => void = () => {};
  let resolveBobLikes: (response: Response) => void = () => {};
  stubFetch((url, init) => {
      requested.push(url.pathname + url.search);
      if (url.pathname === "/api/users/me" && init?.method === "PATCH")
        return Promise.resolve(Response.json({ displayName: "Alice Renamed", bio: "", avatarUrl: null, bannerUrl: null }));
      if (url.pathname === "/api/users/alice")
        return new Promise<Response>((resolve) => {
          resolveAliceProfile = resolve;
        });
      if (url.pathname === "/api/users/bob/likes")
        return new Promise<Response>((resolve) => {
          resolveBobLikes = resolve;
        });
      if (url.pathname === "/api/users/alice/likes")
        return Promise.resolve(Response.json({ items: [postPayload("liked-1", "Alice Renamed", null)], nextCursor: null }));
      if (url.pathname === "/api/posts" && url.searchParams.get("filter") === "replies")
        return Promise.resolve(Response.json(repliesPayload("Alice Renamed")));
      return Promise.resolve(Response.json({}, { status: 404 }));
  });
  setStoreState({
    profileLikes: [ownPost("liked-1", "Alice Player", null)],
  });

  const saving = updateOwnProfile({ displayName: "Alice Renamed" });
  await vi.waitFor(() => expect(requested).toContain("/api/users/alice"));

  setStoreState({
    profileHandle: "bob",
    profileBundle: bobBundle(),
    profileReplies: [ownPost("bob-reply-1", "Bob Player", "post-9", undefined, "bob")],
    profileLikes: [ownPost("bob-liked-0", "Bob Player", null, undefined, "bob")],
  });
  const bobLikesLoad = loadProfileLikes("bob");

  resolveAliceProfile(Response.json(profilePayload("Alice Renamed")));
  await saving;
  resolveBobLikes(Response.json({ items: [postPayload("bob-liked-1", "Bob Player", null)], nextCursor: null }));
  await bobLikesLoad;

  expect(requested).not.toContain("/api/users/alice/likes");
  expect(requested.some((entry) => entry.includes("authorHandle=alice"))).toBe(false);
  expect(getStoreSnapshot().profileLikes[0]?.card.id).toBe("bob-liked-1");
});
