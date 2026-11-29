// spec/social/moderation.md, "Story: Block, mute, follow, and report users or posts"
import { expect, vi } from "vitest";
import { getStoreSnapshot, setStoreState } from "../src/web/store-core.ts";
import { decodePost, type AppChatSummary, type AppPost, type ViewerSession } from "../src/web/types.ts";

export const aliceViewer = {
  accountId: "alice",
  handle: "alice",
  displayName: "Alice Player",
  bio: "",
  avatarUrl: null,
  bannerUrl: null,
  phoneLast2: null,
  phoneVerifiedAt: null,
  emailMasked: null,
  emailVerifiedAt: null,
  uiMode: "game" as const,
  balanceCents: 10_000,
  startingGrantCents: 10_000,
  isAdmin: false,
  isReviewer: false,
  agentGrant: null,
};

export const erinViewer = { ...aliceViewer, accountId: "erin", handle: "erin", displayName: "Erin Fox" };

export function erinAuthMeBody() {
  return {
    authenticated: true,
    viewer: erinViewer,
    acceptedCountries: ["+1"],
    publicAppUrl: "https://feed.fun",
  };
}

export function makeBobChatSummary(): AppChatSummary {
  return {
    id: "chat-1",
    chatType: "Direct",
    title: "Bob",
    subtitle: "@bob",
    memberCount: 2,
    unreadCount: 0,
    lastMessagePreview: "hello",
    lastMessageAt: 2,
    peerAvatarUrl: null,
    peerHandle: "bob",
    members: [],
    isOwner: false,
    isBlocked: false,
  };
}

export function postRaw(overrides: Record<string, unknown>): Record<string, unknown> {
  return {
    id: "post-x",
    authorId: "carol",
    authorKind: "user",
    authorHandle: "carol",
    authorDisplayName: "Carol Analyst",
    content: "Carol market note",
    replyToPostId: null,
    quotePostId: null,
    quotePost: null,
    repostedByHandle: null,
    repostedByName: null,
    likeCount: 0,
    repostCount: 0,
    replyCount: 0,
    likedByViewer: false,
    repostedByViewer: false,
    createdAt: Date.now() - 60_000,
    ...overrides,
  };
}

export const bobPostRaw = postRaw({
  id: "bob-post",
  authorId: "bob",
  authorHandle: "bob",
  authorDisplayName: "Bob Trader",
  content: "Bob alpha call",
});
export const carolRepostedByBobRaw = postRaw({
  id: "carol-post",
  repostedByHandle: "bob",
  repostedByName: "Bob Trader",
});
export const daveQuotingBobRaw = postRaw({
  id: "dave-post",
  authorId: "dave",
  authorHandle: "dave",
  authorDisplayName: "Dave Quant",
  content: "Dave quoting Bob",
  quotePostId: "bob-post",
  quotePost: {
    id: "bob-post",
    authorHandle: "bob",
    authorDisplayName: "Bob Trader",
    content: "Bob alpha call",
  },
});
export const erinPostRaw = postRaw({
  id: "erin-post",
  authorId: "erin",
  authorHandle: "erin",
  authorDisplayName: "Erin Fox",
  content: "Erin unrelated note",
});

export function decodedPost(raw: Record<string, unknown>): AppPost {
  const post = decodePost(raw, "alice");
  if (!post) throw new Error("decode failed");
  return post;
}

export const threadPost = decodedPost(postRaw({ id: "post-1", replyCount: 1 }));
export const existingReply = decodedPost(postRaw({ id: "reply-existing", replyToPostId: "post-1" }));
export const createdReplyRaw = postRaw({ id: "reply-new", replyToPostId: "post-1", content: "Fresh reply" });

export function resetModerationStore(): void {
  setStoreState({
    viewer: null,
    route: "Home",
    feedTab: "latest",
    feedPosts: [],
    explore: { ...getStoreSnapshot().explore, posts: [] },
    profileBundle: null,
    profileHandle: null,
    profileReplies: [],
    marketSocialPosts: [],
    activeThread: null,
    blockedAccounts: [],
  });
}

export function jsonPayload(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "content-type": "application/json" },
  });
}

export function stubFetch(handler: (url: string, method: string) => Promise<Response>): void {
  vi.stubGlobal("fetch", vi.fn((input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
    return handler(url, init?.method ?? "GET");
  }));
}

export function stubFetchUrl(handler: (url: string) => Promise<Response>): void {
  stubFetch((url) => handler(url));
}

export function stubFailedBlock(handle: string): void {
  stubFetchUrl((url) =>
    Promise.resolve(
      url.includes(`/api/users/${handle}/block`) ? jsonPayload({ message: "Block failed" }, 500) : jsonPayload({}, 404),
    ),
  );
}

export function expectFailureNotice(message: string): void {
  const current = getStoreSnapshot();
  expect(current.errorMessage).toBe(message);
  expect(current.toasts.some((t) => t.tone === "destructive" && t.message === message)).toBe(true);
}

function stubFetchWithMute(respond: (url: string) => Promise<Response> | Response | null): void {
  stubFetchUrl(async (url) => {
    if (url.includes("/api/users/bob/mute")) return jsonPayload({ muted: true });
    const hit = respond(url);
    if (hit) return hit;
    if (url.startsWith("/api/markets")) return jsonPayload({ predictions: [], perps: [] });
    return jsonPayload({}, 404);
  });
}

export function gateFetchOn(match: (url: string) => boolean, payload: () => unknown): () => void {
  let release: () => void = () => {};
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  stubFetchWithMute((url) => (match(url) ? gate.then(() => jsonPayload(payload())) : null));
  return () => release();
}

export function stubFetchOn(match: (url: string) => boolean, payload: () => unknown): void {
  stubFetchWithMute((url) => (match(url) ? Promise.resolve(jsonPayload(payload())) : null));
}

export function resetWorldFeedStore(
  overrides: Parameters<typeof setStoreState>[0],
): void {
  setStoreState({
    viewer: aliceViewer,
    route: "Home",
    feedTab: "latest",
    feedPosts: [],
    feedLoading: false,
    explore: { trending: [], articles: [], posts: [], accounts: [], actors: [], organizations: [], tags: [] },
    profileBundle: null,
    profileReplies: [],
    profileLikes: [],
    marketSocialPosts: [],
    activeThread: null,
    activePostId: null,
    ...overrides,
  });
}

export function resetReplyThreadStore(): void {
  resetWorldFeedStore({
    route: "PostDetail",
    feedPosts: [threadPost],
    activeThread: { post: threadPost, parentPost: null, ancestors: [], replies: [existingReply] },
    activePostId: "post-1",
    threadSort: "oldest",
    threadLoading: false,
  });
}

export function makeProfileBundle(
  handle: string,
  displayName: string,
  followersCount: number,
  followingCount: number,
  isOwnProfile: boolean,
) {
  return {
    summary: {
      displayName,
      handle,
      followersCount,
      followingCount,
      isFollowing: false,
      isMuted: false,
      isBlocked: false,
      isOwnProfile,
    },
    id: handle,
    kind: "user" as const,
    postsCount: 0,
    createdAtMs: 0,
    actorMeta: null,
    orgMeta: null,
    viewerFollowedBy: false,
    viewerBlockedBy: false,
    tradeCount: null,
    openPositionCount: null,
    posts: [],
    postsNextCursor: null,
    positions: [],
  };
}

export async function setupAuthStore(handler: (path: string) => Response, viewerState: ViewerSession) {
  stubFetchUrl((url) => Promise.resolve(handler(new URL(url, "https://feed.local").pathname)));
  const core = await import("../src/web/store-core.ts");
  const auth = await import("../src/web/store-auth.ts");
  core.setStoreState({ viewer: viewerState, route: "Settings", settingsTab: "account" });
  return { core, auth };
}

export function makeExploreSearchPayload(post: Record<string, unknown>, handle: string) {
  return {
    trending: [],
    articles: [],
    search: {
      posts: [post],
      accounts: [{ accountId: `acct-${handle}`, handle, displayName: handle, bio: "", avatarUrl: null, viewerFollows: false }],
      actors: [],
      organizations: [],
      tags: [],
    },
  };
}
