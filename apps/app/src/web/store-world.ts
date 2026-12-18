// spec/app/gameplayJourney.md, "Story: Walk the full Feed gameplay loop from visitor to settlement"
import type {
  LeaderboardAudienceFilter,
  LeaderboardMetric,
  LeaderboardScope,
  LeaderboardTimeframe,
  MarketTimeRange,
  PerpRebalanceOrderInput,
} from "@repo/ui";
import { passThrough, requestJson, type ApiResult } from "./api.ts";
import {
  appendAnonymousModeParam,
  clearNotices,
  clearReplyFailureNotice,
  currentUiMode,
  getStoreSnapshot,
  incrementSpaNavDepth,
  pushBrowserRoute,
  recordPublicView,
  requireAuthOrQueue,
  sendApp,
  sendNav,
  setErrorNotice,
  setReplyErrorNotice,
  setStatusNotice,
  setStoreState,
  toSpecTab,
  type StoreState,
  type ThreadReplySort,
  type UiFeedTab,
} from "./store-core.ts";
import {
  type AppNotification,
  type AppPerpMarket,
  type AppPost,
  type AppPredictionMarket,
  type AppProfileBundle,
  type ExploreAccountHit,
  type ExploreActorHit,
  decodeAlphaInvites,
  decodeArticle,
  decodeArticles,
  decodeChatMessages,
  decodeChats,
  decodeClosedPositions,
  decodeEconomy,
  decodeExplore,
  decodeFeedPage,
  decodeFollowList,
  decodeLeaderboardPage,
  decodeLeaderboardPosition,
  decodeMarketPriceHistory,
  decodeMarketTrades,
  decodeModerationList,
  decodeNotifications,
  decodePerpMarket,
  decodePerpPreview,
  decodePnlHistory,
  decodePositions,
  decodePost,
  decodePostThread,
  decodePredictionMarket,
  decodeProfileBundle,
  decodeTrendingList,
  decodeUsersSearch,
  decodeWorldStatus,
  isNotificationVisibleInMode,
  isRecord,
  arr,
  optStr,
  str,
} from "./types.ts";

const likeInFlight = new Set<string>();
const likeServerCountLanded = new Set<string>();
const likeOwnEngagementLanded = new Set<string>();
const likeInFlightKind = new Map<string, "like" | "unlike">();
const repostInFlight = new Set<string>();
const repostServerCountLanded = new Set<string>();
const repostOwnEngagementLanded = new Set<string>();
const repostInFlightKind = new Map<string, "repost" | "unrepost">();

export function markLikeServerCountLanded(postId: string): void {
  if (likeInFlight.has(postId)) likeServerCountLanded.add(postId);
}

export function markLikeOwnEngagementLanded(postId: string, kind: string): void {
  if (likeInFlightKind.get(postId) === kind) likeOwnEngagementLanded.add(postId);
}

export function markRepostServerCountLanded(postId: string): void {
  if (repostInFlight.has(postId)) repostServerCountLanded.add(postId);
}

export function markRepostOwnEngagementLanded(postId: string, kind: string): void {
  if (repostInFlightKind.get(postId) === kind) repostOwnEngagementLanded.add(postId);
}

const replyLiveCountLanded = new Set<string>();

export function markReplyLiveCountLanded(replyPostId: string): void {
  replyLiveCountLanded.add(replyPostId);
}
const followInFlight = new Set<string>();
const followChangeSeq = new Map<string, number>();
let followCommitSeq = 0;
const followCommittedAtSeq = new Map<string, number>();
let profileBundleGen = 0;

function profileIdentityKeys(bundle: AppProfileBundle): string[] {
  return [bundle.summary.handle, bundle.id, bundle.orgMeta?.ticker ?? ""]
    .filter((key) => key.length > 0)
    .map((key) => key.toLowerCase());
}

function bumpFollowChangeSeq(keys: ReadonlyArray<string>): void {
  for (const key of keys) followChangeSeq.set(key, (followChangeSeq.get(key) ?? 0) + 1);
}

function followSeqSnapshot(keys: ReadonlyArray<string>): Map<string, number> {
  return new Map(keys.map((key) => [key, followChangeSeq.get(key) ?? 0]));
}
let feedRequestSeq = 0;
let feedLoadedTab: UiFeedTab = "latest";
let feedTabSwitchSnapshot: { tab: UiFeedTab; posts: ReadonlyArray<AppPost>; cursor: string | null; viewerId: string | null } | null = null;
let authorHideSeq = 0;
const authorHiddenAtSeq = new Map<string, number>();
let authorBlockSeq = 0;
const authorBlockedAtSeq = new Map<string, number>();

function captureAuthorHides(): number {
  return authorHideSeq;
}

function wasAuthorHiddenSince(handle: string, hidesAtStart: number): boolean {
  return (authorHiddenAtSeq.get(handle.toLowerCase()) ?? 0) > hidesAtStart;
}

function captureAuthorBlocks(): number {
  return authorBlockSeq;
}

function wasAuthorBlockedSince(handle: string, blocksAtStart: number): boolean {
  return (authorBlockedAtSeq.get(handle.toLowerCase()) ?? 0) > blocksAtStart;
}

function isAuthorBlockedNow(handle: string): boolean {
  const lower = handle.toLowerCase();
  const s = getStoreSnapshot();
  return authorBlockedAtSeq.has(lower)
    || s.blockedAccounts.some((acc) => acc.handle.toLowerCase() === lower)
    || (s.profileBundle?.summary.handle.toLowerCase() === lower && s.profileBundle.summary.isBlocked === true);
}

function stripHiddenAuthorRefs(p: AppPost, isHidden: (handle: string) => boolean): AppPost {
  const reposter = p.card.repostedBy?.handle ?? p.card.repostedByHandle;
  const stripRepost = reposter !== undefined && isHidden(reposter);
  const stripQuote = p.card.quotePost !== undefined && isHidden(p.card.quotePost.authorHandle);
  if (!stripRepost && !stripQuote) return p;
  return {
    ...p,
    card: {
      ...p.card,
      ...(stripRepost ? { repostedBy: undefined, repostedByHandle: undefined } : {}),
      ...(stripQuote ? { quotePost: undefined } : {}),
    },
  };
}

function dropAuthorsHiddenSince(
  posts: ReadonlyArray<AppPost>,
  hidesAtStart: number,
  profileOwnerHandle?: string,
): ReadonlyArray<AppPost> {
  if (hidesAtStart === authorHideSeq) return posts;
  const isHidden = (handle: string): boolean => wasAuthorHiddenSince(handle, hidesAtStart);
  const owner = profileOwnerHandle?.toLowerCase();
  const ownerHidden = owner !== undefined && isHidden(owner);
  const repostedByOwner = (p: AppPost): boolean => {
    const reposter = p.card.repostedBy?.handle ?? p.card.repostedByHandle;
    return owner !== undefined && reposter !== undefined && reposter.toLowerCase() === owner;
  };
  return posts
    .filter((p) => !isHidden(p.card.authorHandle) && !(ownerHidden && repostedByOwner(p)))
    .map((p) => stripHiddenAuthorRefs(p, isHidden));
}
let exploreRequestSeq = 0;
let exploreLoadedQuery = "";
let exploreLoadedTag: string | null = null;
let userSearchRequestSeq = 0;
let marketDetailsRequestSeq = 0;
let marketsSnapshotSeq = 0;
let appliedMarketsSnapshotSeq = 0;
let leaderboardRequestSeq = 0;
let leaderboardLoadedControls: {
  readonly audience: LeaderboardAudienceFilter;
  readonly timeframe: LeaderboardTimeframe;
  readonly scope: LeaderboardScope;
  readonly metric: LeaderboardMetric;
  readonly page: number;
} = { audience: "traders", timeframe: "ALL", scope: "players", metric: "net_profit", page: 1 };
let pnlHistoryRequestSeq = 0;
let pnlHistoryLoadedRange: MarketTimeRange = "ALL";
let pnlHistoryEverLoaded = false;
let closedPositionsLoadCount = 0;
let economyLoadCount = 0;
let moderationLoadCount = 0;
let moderationChangeSeq = 0;
let accountResetSeq = 0;

function appendUniquePosts(
  existing: ReadonlyArray<AppPost>,
  incoming: ReadonlyArray<AppPost>,
): ReadonlyArray<AppPost> {
  const seen = new Set(existing.map((p) => p.card.id));
  const merged = [...existing];
  for (const post of incoming) {
    if (!seen.has(post.card.id)) {
      seen.add(post.card.id);
      merged.push(post);
    }
  }
  return merged;
}

function findPostInState(postId: string): AppPost | undefined {
  const s = getStoreSnapshot();
  return s.feedPosts.find((p) => p.card.id === postId)
    ?? (s.activeThread?.post.card.id === postId ? s.activeThread.post : undefined)
    ?? s.activeThread?.ancestors.find((p) => p.card.id === postId)
    ?? s.activeThread?.replies.find((p) => p.card.id === postId)
    ?? s.profileBundle?.posts.find((p) => p.card.id === postId)
    ?? s.profileReplies.find((p) => p.card.id === postId)
    ?? s.profileLikes.find((p) => p.card.id === postId)
    ?? s.marketSocialPosts.find((p) => p.card.id === postId)
    ?? s.explore.posts.find((p) => p.card.id === postId);
}

type EngagementState = Pick<AppPost["card"], "liked" | "likeCount" | "reposted" | "repostCount">;

function engagementOf(card: AppPost["card"]): EngagementState {
  return { liked: card.liked, likeCount: card.likeCount, reposted: card.reposted, repostCount: card.repostCount };
}

type CapturedEngagement = {
  readonly states: ReadonlyMap<string, EngagementState>;
  readonly seq: number;
};

type EngagementField<T> = { readonly value: T; readonly seq: number };

type EngagementRecord = {
  readonly viewerId: string | null;
  readonly liked?: EngagementField<boolean>;
  readonly likeCount?: EngagementField<number>;
  readonly reposted?: EngagementField<boolean>;
  readonly repostCount?: EngagementField<number>;
};

let engagementChangeSeq = 0;
const engagementRecords = new Map<string, EngagementRecord>();

function currentViewerId(): string | null {
  return getStoreSnapshot().viewer?.accountId ?? null;
}

function engagementRecordFor(postId: string): EngagementRecord | undefined {
  const record = engagementRecords.get(postId);
  return record && record.viewerId === currentViewerId() ? record : undefined;
}

function updateEngagementRecord(postId: string, patch: Partial<Omit<EngagementRecord, "viewerId">>): void {
  engagementRecords.set(postId, { ...engagementRecordFor(postId), viewerId: currentViewerId(), ...patch });
}

function recordEngagementFields(
  postId: string,
  fields: { readonly liked?: boolean; readonly likeCount?: number; readonly reposted?: boolean; readonly repostCount?: number },
): void {
  engagementChangeSeq += 1;
  const seq = engagementChangeSeq;
  updateEngagementRecord(postId, {
    ...(fields.liked !== undefined ? { liked: { value: fields.liked, seq } } : {}),
    ...(fields.likeCount !== undefined ? { likeCount: { value: fields.likeCount, seq } } : {}),
    ...(fields.reposted !== undefined ? { reposted: { value: fields.reposted, seq } } : {}),
    ...(fields.repostCount !== undefined ? { repostCount: { value: fields.repostCount, seq } } : {}),
  });
}

export function recordLiveEngagementCounts(
  postId: string,
  counts: { readonly likeCount?: number; readonly repostCount?: number },
): void {
  if (!engagementRecordFor(postId)) return;
  if (counts.likeCount === undefined && counts.repostCount === undefined) return;
  recordEngagementFields(postId, counts);
}

function captureEngagement(): CapturedEngagement {
  const s = getStoreSnapshot();
  const captured = new Map<string, EngagementState>();
  const lists: ReadonlyArray<ReadonlyArray<AppPost>> = [
    s.feedPosts,
    s.explore.posts,
    s.profileBundle?.posts ?? [],
    s.profileReplies,
    s.profileLikes,
    s.marketSocialPosts,
    s.activeThread ? [s.activeThread.post, ...(s.activeThread.parentPost ? [s.activeThread.parentPost] : []), ...s.activeThread.ancestors, ...s.activeThread.replies] : [],
  ];
  for (const list of lists) {
    for (const post of list) {
      if (!captured.has(post.card.id)) captured.set(post.card.id, engagementOf(post.card));
    }
  }
  return { states: captured, seq: engagementChangeSeq };
}

function preserveEngagementSince(
  posts: ReadonlyArray<AppPost>,
  captured: CapturedEngagement,
): ReadonlyArray<AppPost> {
  return posts.map((post) => {
    const start = captured.states.get(post.card.id);
    const current = findPostInState(post.card.id);
    if (start && current) {
      const now = engagementOf(current.card);
      if (now.liked === start.liked && now.likeCount === start.likeCount && now.reposted === start.reposted && now.repostCount === start.repostCount) return post;
      return { ...post, card: { ...post.card, ...now } };
    }
    const record = engagementRecordFor(post.card.id);
    if (!record) return post;
    return {
      ...post,
      card: {
        ...post.card,
        ...(record.liked && record.liked.seq > captured.seq ? { liked: record.liked.value } : {}),
        ...(record.likeCount && record.likeCount.seq > captured.seq ? { likeCount: record.likeCount.value } : {}),
        ...(record.reposted && record.reposted.seq > captured.seq ? { reposted: record.reposted.value } : {}),
        ...(record.repostCount && record.repostCount.seq > captured.seq ? { repostCount: record.repostCount.value } : {}),
      },
    };
  });
}

let replyCreationSeq = 0;
const replyCreatedAtSeq = new Map<string, number>();

function captureReplyCreations(): number {
  return replyCreationSeq;
}

function wasReplyCreatedSince(postId: string, creationsAtStart: number): boolean {
  return (replyCreatedAtSeq.get(postId) ?? 0) > creationsAtStart;
}

let postDeletionSeq = 0;
const postDeletedAtSeq = new Map<string, number>();

let postDeleteOrderSeq = 0;
const postDeleteInitiatedAtSeq = new Map<string, number>();
let profileCountHandle: string | null = null;
let profileCountLandedAtSeq = 0;

function capturePostDeletions(): number {
  return postDeletionSeq;
}

function wasPostDeletedSince(postId: string, deletionsAtStart: number): boolean {
  return (postDeletedAtSeq.get(postId) ?? 0) > deletionsAtStart;
}

function dropPostsDeletedSince(
  posts: ReadonlyArray<AppPost>,
  deletionsAtStart: number,
): ReadonlyArray<AppPost> {
  const droppedRepliesByParent = new Map<string, number>();
  for (const post of posts) {
    if (wasPostDeletedSince(post.card.id, deletionsAtStart) && post.replyToPostId) {
      droppedRepliesByParent.set(post.replyToPostId, (droppedRepliesByParent.get(post.replyToPostId) ?? 0) + 1);
    }
  }
  return posts
    .filter((post) => !wasPostDeletedSince(post.card.id, deletionsAtStart))
    .map((post) => {
      const droppedReplies = droppedRepliesByParent.get(post.card.id) ?? 0;
      const quote = post.card.quotePost;
      const tombstoneQuote = quote && !quote.deleted && wasPostDeletedSince(quote.id, deletionsAtStart);
      if (droppedReplies === 0 && !tombstoneQuote) return post;
      return {
        ...post,
        card: {
          ...post.card,
          ...(droppedReplies > 0 ? { replyCount: Math.max(0, post.card.replyCount - droppedReplies) } : {}),
          ...(tombstoneQuote && quote
            ? {
                quotePost: {
                  id: quote.id,
                  authorDisplayName: "",
                  authorHandle: "",
                  isNpcParody: false,
                  content: "",
                  deleted: true,
                },
              }
            : {}),
        },
      };
    });
}

function preserveFollowSince(
  fetched: AppProfileBundle,
  lower: string,
  followSeqAtStart: ReadonlyMap<string, number>,
): AppProfileBundle {
  const fetchedKeys = profileIdentityKeys(fetched);
  const changed = [...fetchedKeys, ...followSeqAtStart.keys()].some(
    (key) => (followChangeSeq.get(key) ?? 0) !== (followSeqAtStart.get(key) ?? 0),
  );
  if (!changed) return fetched;
  const local = getStoreSnapshot().profileBundle;
  if (!local) return fetched;
  const localKeys = profileIdentityKeys(local);
  if (!localKeys.includes(lower) && !localKeys.some((key) => fetchedKeys.includes(key))) return fetched;
  const localSummary = local.summary;
  const fetchedSummary = fetched.summary;
  const fetchedHandle = fetchedSummary.handle.toLowerCase();
  const flip = localSummary.isFollowing === fetchedSummary.isFollowing ? 0 : localSummary.isFollowing ? 1 : -1;
  return {
    ...fetched,
    summary: {
      ...fetchedSummary,
      isFollowing: localSummary.isFollowing,
      followersCount: Math.max(0, fetchedSummary.followersCount + flip),
      followingCount: fetchedSummary.isOwnProfile ? localSummary.followingCount : fetchedSummary.followingCount,
    },
    posts: fetched.posts.map((p) =>
      p.card.authorHandle.toLowerCase() === fetchedHandle
        ? { ...p, card: { ...p.card, isFollowingAuthor: localSummary.isFollowing } }
        : p,
    ),
  };
}

function preserveModerationSince(
  fetched: AppProfileBundle,
  hidesAtStart: number,
): AppProfileBundle {
  const ownerLower = fetched.summary.handle.toLowerCase();
  const withoutOwnerReposts = fetched.posts.filter((p) => {
    const reposter = p.card.repostedBy?.handle ?? p.card.repostedByHandle;
    return reposter === undefined || reposter.toLowerCase() !== ownerLower;
  });
  const local = getStoreSnapshot().profileBundle;
  const fetchedKeys = profileIdentityKeys(fetched);
  const localMatches = local !== null && profileIdentityKeys(local).some((key) => fetchedKeys.includes(key));
  return {
    ...fetched,
    posts: dropAuthorsHiddenSince(withoutOwnerReposts, hidesAtStart),
    postsCount: 0,
    postsNextCursor: null,
    summary: localMatches && local
      ? { ...fetched.summary, isBlocked: local.summary.isBlocked, isMuted: local.summary.isMuted }
      : fetched.summary,
  };
}

export function patchPostCardAcrossStore(postId: string, updater: (card: AppPost["card"]) => AppPost["card"]): void {
  const patchPost = (post: AppPost): AppPost =>
    post.card.id === postId ? { ...post, card: updater(post.card) } : post;
  const patchList = (list: ReadonlyArray<AppPost>) => list.map(patchPost);
  const cur = getStoreSnapshot();
  setStoreState({
    feedPosts: patchList(cur.feedPosts),
    explore: { ...cur.explore, posts: patchList(cur.explore.posts) },
    profileBundle: cur.profileBundle ? { ...cur.profileBundle, posts: patchList(cur.profileBundle.posts) } : null,
    profileReplies: patchList(cur.profileReplies),
    profileLikes: patchList(cur.profileLikes),
    marketSocialPosts: patchList(cur.marketSocialPosts),
    activeThread: cur.activeThread
      ? {
          post: patchPost(cur.activeThread.post),
          parentPost: cur.activeThread.parentPost ? patchPost(cur.activeThread.parentPost) : null,
          ancestors: patchList(cur.activeThread.ancestors),
          replies: patchList(cur.activeThread.replies),
        }
      : null,
  });
}

function cleanedPostLists(
  cur: StoreState,
  cleanList: (list: ReadonlyArray<AppPost>) => ReadonlyArray<AppPost>,
  cleanProfileList: (list: ReadonlyArray<AppPost>) => ReadonlyArray<AppPost> = cleanList,
): Pick<StoreState, "feedPosts" | "explore" | "profileBundle" | "profileReplies" | "profileLikes" | "marketSocialPosts"> {
  return {
    feedPosts: cleanList(cur.feedPosts),
    explore: { ...cur.explore, posts: cleanList(cur.explore.posts) },
    profileBundle: cur.profileBundle
      ? { ...cur.profileBundle, posts: cleanProfileList(cur.profileBundle.posts) }
      : null,
    profileReplies: cleanProfileList(cur.profileReplies),
    profileLikes: cleanList(cur.profileLikes),
    marketSocialPosts: cleanList(cur.marketSocialPosts),
  };
}

export function removePostAcrossStore(
  postId: string,
  parentInfo?: { readonly replyToPostId?: string | null; readonly parentReplyCount?: number | null },
): void {
  postDeletionSeq += 1;
  postDeletedAtSeq.set(postId, postDeletionSeq);
  const cur = getStoreSnapshot();
  const existing = findPostInState(postId);
  const parentId = parentInfo?.replyToPostId ?? existing?.replyToPostId ?? null;
  const thread = cur.activeThread;
  const adjustParent = (post: AppPost): AppPost => {
    if (!parentId || post.card.id !== parentId) return post;
    const nextCount = typeof parentInfo?.parentReplyCount === "number"
      ? Math.max(0, parentInfo.parentReplyCount)
      : Math.max(0, post.card.replyCount - 1);
    return { ...post, card: { ...post.card, replyCount: nextCount } };
  };
  const tombstoneQuote = (post: AppPost): AppPost =>
    post.card.quotePost?.id === postId
      ? {
          ...post,
          card: {
            ...post.card,
            quotePost: {
              id: postId,
              authorDisplayName: "",
              authorHandle: "",
              isNpcParody: false,
              content: "",
              deleted: true,
            },
          },
        }
      : post;
  const cleanList = (list: ReadonlyArray<AppPost>) =>
    list.filter((p) => p.card.id !== postId).map((p) => adjustParent(tombstoneQuote(p)));
  const bundle = cur.profileBundle;
  const initiatedAtSeq = postDeleteInitiatedAtSeq.get(postId);
  const countPredatesDelete = bundle !== null
    && initiatedAtSeq !== undefined
    && profileCountHandle === bundle.summary.handle.toLowerCase()
    && initiatedAtSeq > profileCountLandedAtSeq;
  const removedFromProfile = bundle !== null
    && existing !== undefined
    && existing.card.authorHandle.toLowerCase() === bundle.summary.handle.toLowerCase()
    && (bundle.posts.some((p) => p.card.id === postId)
      || cur.profileReplies.some((p) => p.card.id === postId)
      || (countPredatesDelete && (bundle.postsNextCursor !== null || existing.replyToPostId !== null)));
  const cleaned = cleanedPostLists(cur, cleanList);
  setStoreState({
    ...cleaned,
    profileBundle: cleaned.profileBundle
      ? {
          ...cleaned.profileBundle,
          postsCount: removedFromProfile ? Math.max(0, cleaned.profileBundle.postsCount - 1) : cleaned.profileBundle.postsCount,
        }
      : null,
    activeThread: thread
      ? thread.post.card.id === postId
        ? null
        : {
            post: adjustParent(tombstoneQuote(thread.post)),
            parentPost: thread.parentPost ? adjustParent(tombstoneQuote(thread.parentPost)) : null,
            ancestors: cleanList(thread.ancestors),
            replies: cleanList(thread.replies),
          }
      : null,
  });
}

function filterAuthorOutOfFeeds(handle: string, clearTraderActivity = false): void {
  const normalized = handle.toLowerCase();
  const isBlockedHandle = (value: string): boolean => value.toLowerCase() === normalized;
  const isBlockedReposter = (p: AppPost): boolean => {
    const reposter = p.card.repostedBy?.handle ?? p.card.repostedByHandle;
    return reposter !== undefined && isBlockedHandle(reposter);
  };
  const cleanPost = (p: AppPost): AppPost => stripHiddenAuthorRefs(p, isBlockedHandle);
  const cleanList = (list: ReadonlyArray<AppPost>): ReadonlyArray<AppPost> =>
    list.filter((p) => !isBlockedHandle(p.card.authorHandle)).map(cleanPost);
  const cur = getStoreSnapshot();
  const profileOwnerBlocked = cur.profileBundle !== null && isBlockedHandle(cur.profileBundle.summary.handle);
  const cleanProfileList = profileOwnerBlocked
    ? (list: ReadonlyArray<AppPost>): ReadonlyArray<AppPost> =>
        list.filter((p) => !isBlockedHandle(p.card.authorHandle) && !isBlockedReposter(p)).map(cleanPost)
    : cleanList;
  const thread = cur.activeThread;
  const cleaned = cleanedPostLists(cur, cleanList, cleanProfileList);
  setStoreState({
    ...cleaned,
    profileBundle: cleaned.profileBundle && profileOwnerBlocked
      ? {
          ...cleaned.profileBundle,
          postsCount: 0,
          postsNextCursor: null,
          ...(clearTraderActivity ? { tradeCount: null, openPositionCount: null, positions: [] } : {}),
        }
      : cleaned.profileBundle,
    profileTrades: profileOwnerBlocked && clearTraderActivity ? [] : cur.profileTrades,
    explore: {
      ...cur.explore,
      posts: cleanList(cur.explore.posts),
      accounts: cur.explore.accounts.filter((a) => !isBlockedHandle(a.handle)),
      actors: cur.explore.actors.filter((a) => !isBlockedHandle(a.username)),
    },
    activeThread: thread
      ? isBlockedHandle(thread.post.card.authorHandle)
        ? null
        : {
            post: cleanPost(thread.post),
            parentPost: thread.parentPost && !isBlockedHandle(thread.parentPost.card.authorHandle)
              ? cleanPost(thread.parentPost)
              : null,
            ancestors: cleanList(thread.ancestors),
            replies: cleanList(thread.replies),
          }
      : null,
  });
}

function syncAtRiskPositions(positions: ReadonlyArray<{ readonly isClosed: boolean }>): void {
  const atRisk = positions.some((p) => !p.isClosed);
  sendNav({ type: "setAtRiskPositions", atRisk });
  sendApp({ type: "updateAtRiskPositions", atRisk });
}

export async function loadFeed(tabOverride?: UiFeedTab): Promise<void> {
  const s = getStoreSnapshot();
  const tab = tabOverride ?? s.feedTab;
  const viewerId = s.viewer?.accountId ?? null;
  const reqSeq = ++feedRequestSeq;
  const engagementAtStart = captureEngagement();
  const deletionsAtStart = capturePostDeletions();
  const hidesAtStart = captureAuthorHides();
  setStoreState({ feedLoading: true, feedLoadingMore: false, feedLoadFailed: false });
  const url = appendAnonymousModeParam(`/api/feed?tab=${encodeURIComponent(tab)}`, s);
  const res = await requestJson(url, {
    parse: (raw) => decodeFeedPage(raw, viewerId),
  });
  const latest = getStoreSnapshot();
  if (reqSeq !== feedRequestSeq || latest.feedTab !== tab) return;
  if (res.ok) {
    feedLoadedTab = tab;
    feedTabSwitchSnapshot = null;
    setStoreState({
      feedPosts: dropAuthorsHiddenSince(
        dropPostsDeletedSince(preserveEngagementSince(res.data.items, engagementAtStart), deletionsAtStart),
        hidesAtStart,
      ),
      feedNextCursor: res.data.nextCursor,
      feedLoading: false,
      feedLoadFailed: false,
      pendingNewPostCount: 0,
    });
    return;
  }
  if (feedLoadedTab !== tab && (feedLoadedTab === "latest" || latest.viewer !== null)) {
    const specTab = toSpecTab(feedLoadedTab);
    sendNav({ type: "selectFeedTab", tab: specTab });
    sendApp({ type: "selectTab", tab: specTab });
    const snapshot = feedTabSwitchSnapshot;
    feedTabSwitchSnapshot = null;
    setStoreState({
      feedTab: feedLoadedTab,
      feedLoading: false,
      ...(snapshot && snapshot.tab === feedLoadedTab && snapshot.viewerId === (latest.viewer?.accountId ?? null)
        ? { feedPosts: snapshot.posts, feedNextCursor: snapshot.cursor }
        : {}),
    });
  } else if (feedLoadedTab !== tab) {
    feedTabSwitchSnapshot = null;
    setStoreState({ feedPosts: [], feedNextCursor: null, feedLoading: false });
  } else {
    const snapshot = feedTabSwitchSnapshot;
    feedTabSwitchSnapshot = null;
    setStoreState({
      feedLoading: false,
      ...(snapshot && snapshot.tab === tab && snapshot.viewerId === (latest.viewer?.accountId ?? null)
        ? { feedPosts: snapshot.posts, feedNextCursor: snapshot.cursor }
        : {}),
    });
  }
  setStoreState({ feedLoadFailed: getStoreSnapshot().feedPosts.length === 0 });
  setErrorNotice(res.message);
}

export async function flushPendingNewPosts(): Promise<void> {
  if (getStoreSnapshot().feedLoading) return;
  if (typeof window !== "undefined") {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  await loadFeed();
}

export async function loadMoreFeed(): Promise<void> {
  const s = getStoreSnapshot();
  if (!s.feedNextCursor || s.feedLoading || s.feedLoadingMore) return;
  const tab = s.feedTab;
  const viewerId = s.viewer?.accountId ?? null;
  const reqSeq = feedRequestSeq;
  const engagementAtStart = captureEngagement();
  const deletionsAtStart = capturePostDeletions();
  const hidesAtStart = captureAuthorHides();
  setStoreState({ feedLoadingMore: true });
  const url = appendAnonymousModeParam(
    `/api/feed?tab=${encodeURIComponent(tab)}&cursor=${encodeURIComponent(s.feedNextCursor)}`,
    s,
  );
  const res = await requestJson(url, { parse: (raw) => decodeFeedPage(raw, viewerId) });
  const latest = getStoreSnapshot();
  if (reqSeq !== feedRequestSeq || latest.feedTab !== tab) return;
  if (res.ok) {
    setStoreState({
      feedPosts: appendUniquePosts(
        latest.feedPosts,
        dropAuthorsHiddenSince(
          dropPostsDeletedSince(preserveEngagementSince(res.data.items, engagementAtStart), deletionsAtStart),
          hidesAtStart,
        ),
      ),
      feedNextCursor: res.data.nextCursor,
      feedLoadingMore: false,
    });
    return;
  }
  setStoreState({ feedLoadingMore: false });
  setErrorNotice(res.message);
}

let trendingLoadCount = 0;

export async function loadTrending(): Promise<void> {
  const s = getStoreSnapshot();
  const loadId = ++trendingLoadCount;
  setStoreState({ trendingLoading: true });
  const [trendRes, articlesRes] = await Promise.all([
    requestJson(appendAnonymousModeParam("/api/trending", s), { parse: decodeTrendingList }),
    requestJson(appendAnonymousModeParam("/api/articles?limit=10", s), { parse: decodeArticles }),
  ]);
  if (loadId !== trendingLoadCount) return;
  const cur = getStoreSnapshot();
  const nextTrending = trendRes.ok ? trendRes.data : cur.rightRailTrending;
  const nextArticles = articlesRes.ok && articlesRes.data.length > 0 ? articlesRes.data : cur.rightRailArticles;
  setStoreState({
    trendingLoading: false,
    rightRailTrending: nextTrending,
    rightRailArticles: nextArticles,
    explore: {
      ...cur.explore,
      ...(trendRes.ok ? { trending: trendRes.data } : {}),
      ...(articlesRes.ok && articlesRes.data.length > 0 ? { articles: articlesRes.data } : {}),
    },
  });
  const failed = !trendRes.ok ? trendRes : !articlesRes.ok ? articlesRes : null;
  if (failed) {
    setErrorNotice(failed.message);
  }
}

export async function selectFeedTab(tab: UiFeedTab): Promise<void> {
  const s = getStoreSnapshot();
  if (tab === "following" && s.viewer === null) {
    requireAuthOrQueue({ kind: "switch_tab", tab, label: "view the Following feed" });
    return;
  }
  const specTab = toSpecTab(tab);
  sendNav({ type: "selectFeedTab", tab: specTab });
  sendApp({ type: "selectTab", tab: specTab });
  if (tab !== s.feedTab) {
    if (s.feedTab === feedLoadedTab) {
      feedTabSwitchSnapshot = { tab: s.feedTab, posts: s.feedPosts, cursor: s.feedNextCursor, viewerId: s.viewer?.accountId ?? null };
    }
    setStoreState({ feedTab: tab, feedPosts: [], feedNextCursor: null, feedLoadingMore: false, pendingNewPostCount: 0 });
  } else {
    setStoreState({ feedTab: tab });
  }
  await loadFeed(tab);
}

let threadRequestSeq = 0;
let threadLoadedSort: ThreadReplySort | null = null;
let threadLoadedPostId: string | null = null;

export async function openThread(postId: string, sortOverride?: ThreadReplySort): Promise<void> {
  const s = getStoreSnapshot();
  const prevSort = s.threadSort;
  const displayedSortAtStart: ThreadReplySort | null = s.activeThread?.post.card.id !== postId
    ? null
    : s.threadLoading
      ? (threadLoadedPostId === postId ? threadLoadedSort : null)
      : s.threadSort;
  const sort = sortOverride ?? s.threadSort;
  const viewerId = s.viewer?.accountId ?? null;
  threadRequestSeq += 1;
  const requestSeq = threadRequestSeq;
  const engagementAtStart = captureEngagement();
  const deletionsAtStart = capturePostDeletions();
  const creationsAtStart = captureReplyCreations();
  const hidesAtStart = captureAuthorHides();
  setStoreState({
    threadLoading: true,
    threadLoadFailed: false,
    activePostId: postId,
    threadSort: sort,
    activeThread: s.activeThread?.post.card.id === postId ? s.activeThread : null,
  });
  recordPublicView("PostDetail");
  const baseUrl = `/api/posts/${encodeURIComponent(postId)}?sort=${encodeURIComponent(sort)}`;
  const res = await requestJson(appendAnonymousModeParam(baseUrl, s), {
    parse: (raw) => decodePostThread(raw, viewerId),
  });
  if (requestSeq !== threadRequestSeq) return;
  if (res.ok && res.data) {
    const thread = res.data;
    if (wasPostDeletedSince(thread.post.card.id, deletionsAtStart)) {
      setStoreState({ threadLoading: false, threadSort: displayedSortAtStart ?? prevSort });
      setErrorNotice("Post not found");
      return;
    }
    if (wasAuthorHiddenSince(thread.post.card.authorHandle, hidesAtStart)) {
      setStoreState({ activeThread: null, threadLoading: false });
      return;
    }
    for (const reply of thread.replies) replyLiveCountLanded.delete(reply.card.id);
    const parentPost = thread.parentPost && !wasPostDeletedSince(thread.parentPost.card.id, deletionsAtStart)
      ? dropAuthorsHiddenSince(
          dropPostsDeletedSince(preserveEngagementSince([thread.parentPost], engagementAtStart), deletionsAtStart),
          hidesAtStart,
        )[0] ?? null
      : null;
    const droppedRootReplies = thread.replies.filter(
      (reply) => reply.replyToPostId === thread.post.card.id && wasPostDeletedSince(reply.card.id, deletionsAtStart),
    ).length;
    const rootPost = dropAuthorsHiddenSince(
      dropPostsDeletedSince(preserveEngagementSince([thread.post], engagementAtStart), deletionsAtStart),
      hidesAtStart,
    )[0] ?? thread.post;
    const landedReplies = dropAuthorsHiddenSince(
      dropPostsDeletedSince(preserveEngagementSince(thread.replies, engagementAtStart), deletionsAtStart),
      hidesAtStart,
    );
    const landedIds = new Set(landedReplies.map((reply) => reply.card.id));
    const currentThread = getStoreSnapshot().activeThread;
    const preservedReplies = currentThread?.post.card.id === thread.post.card.id
      ? currentThread.replies.filter(
          (reply) => wasReplyCreatedSince(reply.card.id, creationsAtStart)
            && !landedIds.has(reply.card.id)
            && !wasPostDeletedSince(reply.card.id, deletionsAtStart)
            && !wasAuthorHiddenSince(reply.card.authorHandle, hidesAtStart),
        )
      : [];
    const preservedRootReplies = preservedReplies.filter((reply) => reply.replyToPostId === thread.post.card.id).length;
    const replyCountDelta = preservedRootReplies - droppedRootReplies;
    setStoreState({
      activeThread: {
        post: replyCountDelta !== 0
          ? { ...rootPost, card: { ...rootPost.card, replyCount: Math.max(0, rootPost.card.replyCount + replyCountDelta) } }
          : rootPost,
        parentPost,
        ancestors: dropAuthorsHiddenSince(
          dropPostsDeletedSince(preserveEngagementSince(thread.ancestors, engagementAtStart), deletionsAtStart),
          hidesAtStart,
        ),
        replies: sort === "newest" ? [...preservedReplies, ...landedReplies] : [...landedReplies, ...preservedReplies],
      },
      threadLoading: false,
      threadLoadFailed: false,
    });
    threadLoadedSort = sort;
    threadLoadedPostId = postId;
    return;
  }
  setStoreState({
    threadLoading: false,
    threadSort: displayedSortAtStart ?? prevSort,
    threadLoadFailed: !res.ok && res.status !== 404 && getStoreSnapshot().activeThread === null,
  });
  setErrorNotice(res.ok ? "Post not found" : res.message);
}

export function closeThread(): void {
  threadRequestSeq += 1;
  threadLoadedSort = null;
  threadLoadedPostId = null;
  setStoreState({ activeThread: null, activePostId: null, threadLoading: false, threadLoadFailed: false });
}

export async function loadArticle(articleId: string): Promise<void> {
  const s = getStoreSnapshot();
  const cached = s.explore.articles.find((a) => a.id === articleId) ?? null;
  setStoreState({
    activeArticleId: articleId,
    activeArticle: cached,
    articleLoading: true,
    articleLoadFailed: false,
  });
  recordPublicView("Explore");
  const res = await requestJson(appendAnonymousModeParam(`/api/articles/${encodeURIComponent(articleId)}`, s), {
    parse: decodeArticle,
  });
  if (getStoreSnapshot().activeArticleId !== articleId) return;
  if (res.ok && res.data) {
    setStoreState({ activeArticle: res.data, articleLoading: false, articleLoadFailed: false });
    return;
  }
  setStoreState({
    articleLoading: false,
    articleLoadFailed: !res.ok && res.status !== 404 && getStoreSnapshot().activeArticle === null,
  });
  setErrorNotice(res.ok ? "Article not found" : res.message);
}

export async function createPost(
  content: string,
  options?: { readonly replyToPostId?: string; readonly quotePostId?: string; readonly marketId?: string; readonly ticker?: string },
): Promise<{ readonly kind: "published" | "queued" } | { readonly kind: "failed"; readonly message: string }> {
  const label = options?.replyToPostId ? "reply to this post" : options?.quotePostId ? "quote this post" : "publish this post";
  const pending = options?.replyToPostId
    ? { kind: "reply" as const, postId: options.replyToPostId, content, label }
    : { kind: "post" as const, content, ...(options?.quotePostId ? { quotePostId: options.quotePostId } : {}), label };
  if (!requireAuthOrQueue(pending)) return { kind: "queued" };
  clearNotices();
  const viewerId = getStoreSnapshot().viewer?.accountId ?? null;
  const resetsAtStart = accountResetSeq;
  const res = await requestJson("/api/posts", {
    method: "POST",
    body: {
      content,
      ...(options?.replyToPostId ? { replyToPostId: options.replyToPostId } : {}),
      ...(options?.quotePostId ? { quotePostId: options.quotePostId } : {}),
      ...(options?.marketId ? { marketId: options.marketId } : {}),
      ...(options?.ticker ? { ticker: options.ticker } : {}),
    },
    parse: (raw) => decodePost(raw, viewerId),
  });
  const viewerStillCurrent = (getStoreSnapshot().viewer?.accountId ?? null) === viewerId;
  if (!res.ok) {
    if (viewerStillCurrent && resetsAtStart === accountResetSeq) {
      if (options?.replyToPostId) {
        setReplyErrorNotice(options.replyToPostId, res.message);
      } else {
        setErrorNotice(res.message);
      }
    }
    return { kind: "failed", message: res.message };
  }
  if (!viewerStillCurrent) return { kind: "published" };
  if (options?.replyToPostId) {
    clearReplyFailureNotice(options.replyToPostId);
    setStoreState({
      postedReplyClear: {
        postId: options.replyToPostId,
        content,
        seq: (getStoreSnapshot().postedReplyClear?.seq ?? 0) + 1,
      },
    });
  }
  setStatusNotice(options?.replyToPostId ? "Reply posted." : "Post published.");
  if (res.data && options?.replyToPostId) {
    const created = res.data;
    const liveCountLanded = replyLiveCountLanded.delete(created.card.id);
    const curThread = getStoreSnapshot().activeThread;
    if (curThread && curThread.post.card.id === options.replyToPostId && !curThread.replies.some((r) => r.card.id === created.card.id)) {
      replyCreatedAtSeq.set(created.card.id, ++replyCreationSeq);
      const replies = getStoreSnapshot().threadSort === "newest"
        ? [created, ...curThread.replies]
        : [...curThread.replies, created];
      setStoreState({ activeThread: { ...curThread, replies } });
      if (!liveCountLanded) patchPostCardAcrossStore(curThread.post.card.id, (card) => ({ ...card, replyCount: card.replyCount + 1 }));
    }
  }
  const cur = getStoreSnapshot();
  if (res.data && !options?.replyToPostId) {
    const matchesActiveMarket =
      (options?.ticker && cur.selectedMarketKind === "perp" && cur.selectedMarketId?.toUpperCase() === options.ticker.toUpperCase()) ||
      (options?.marketId && cur.selectedMarketKind === "prediction" && cur.selectedMarketId === options.marketId);
    const bundle = cur.profileBundle;
    const bundleIsAuthor =
      bundle !== null && bundle.summary.handle.toLowerCase() === res.data.card.authorHandle.toLowerCase();
    const bundleHasPost = bundleIsAuthor && bundle.posts.some((p) => p.card.id === res.data?.card.id);
    setStoreState({
      feedPosts: [res.data, ...cur.feedPosts.filter((p) => p.card.id !== res.data?.card.id)],
      ...(matchesActiveMarket
        ? { marketSocialPosts: [res.data, ...cur.marketSocialPosts.filter((p) => p.card.id !== res.data?.card.id)] }
        : {}),
      ...(bundleIsAuthor && !bundleHasPost
        ? {
            profileBundle: {
              ...bundle,
              posts: [res.data, ...bundle.posts],
              postsCount: bundle.postsCount + 1,
            },
          }
        : {}),
    });
  } else {
    await loadFeed();
  }
  const thread = getStoreSnapshot().activeThread;
  if (thread && options?.replyToPostId === thread.post.card.id) {
    await openThread(thread.post.card.id, getStoreSnapshot().threadSort);
  }
  return { kind: "published" };
}

export async function deletePost(postId: string): Promise<boolean> {
  if (!getStoreSnapshot().viewer) return false;
  postDeleteOrderSeq += 1;
  postDeleteInitiatedAtSeq.set(postId, postDeleteOrderSeq);
  const res = await requestJson(`/api/posts/${encodeURIComponent(postId)}`, {
    method: "DELETE",
    parse: passThrough,
  });
  if (!res.ok) {
    postDeleteInitiatedAtSeq.delete(postId);
    setErrorNotice(res.message);
    return false;
  }
  const rec = isRecord(res.data) ? res.data : {};
  const replyToPostId = optStr(rec.replyToPostId ?? rec.reply_to_post_id);
  const parentReplyCount = typeof rec.parentReplyCount === "number" ? rec.parentReplyCount : null;
  const wasActiveDetail = getStoreSnapshot().route === "PostDetail" && getStoreSnapshot().activePostId === postId;
  removePostAcrossStore(postId, { replyToPostId, parentReplyCount });
  setStatusNotice("Post deleted.");
  if (wasActiveDetail) {
    pushBrowserRoute("Home");
    setStoreState({ route: "Home", activePostId: null });
  }
  return true;
}

export async function toggleLike(postId: string): Promise<void> {
  const existing = findPostInState(postId);
  const currentlyLiked = existing?.card.liked ?? false;
  if (!requireAuthOrQueue({ kind: "like", postId, currentlyLiked, label: "like this post" })) return;
  if (likeInFlight.has(postId)) return;
  likeInFlight.add(postId);
  likeInFlightKind.set(postId, currentlyLiked ? "unlike" : "like");
  likeServerCountLanded.delete(postId);
  likeOwnEngagementLanded.delete(postId);
  const prevCount = existing?.card.likeCount ?? 0;
  const prevRecord = engagementRecordFor(postId);
  const optimisticLiked = !currentlyLiked;
  const delta = optimisticLiked ? 1 : -1;
  const optimisticCount = Math.max(0, prevCount + delta);
  patchPostCardAcrossStore(postId, (card) => ({
    ...card,
    liked: optimisticLiked,
    likeCount: Math.max(0, card.likeCount + delta),
  }));
  recordEngagementFields(postId, { liked: optimisticLiked, likeCount: optimisticCount });
  const optimisticSeq = engagementChangeSeq;
  try {
    const res = await requestJson(`/api/posts/${encodeURIComponent(postId)}/like`, {
      method: currentlyLiked ? "DELETE" : "POST",
      parse: passThrough,
    });
    if (!res.ok) {
      const serverCountLanded = likeServerCountLanded.has(postId);
      patchPostCardAcrossStore(postId, (card) => card.liked === currentlyLiked ? card : ({
        ...card,
        liked: currentlyLiked,
        ...(serverCountLanded ? {} : { likeCount: Math.max(0, card.likeCount - delta) }),
      }));
      const liveCount = engagementRecordFor(postId)?.likeCount;
      updateEngagementRecord(postId, {
        liked: { value: currentlyLiked, seq: prevRecord?.liked?.seq ?? 0 },
        likeCount: liveCount && liveCount.seq > optimisticSeq ? liveCount : { value: prevCount, seq: prevRecord?.likeCount?.seq ?? 0 },
      });
      setErrorNotice(res.message);
      return;
    }
    const rec = isRecord(res.data) ? res.data : {};
    const serverLiked = typeof rec.liked === "boolean" ? rec.liked : optimisticLiked;
    const serverCount = typeof rec.likeCount === "number" ? rec.likeCount : optimisticCount;
    const ownEngagementLanded = likeOwnEngagementLanded.has(postId);
    patchPostCardAcrossStore(postId, (card) => ({
      ...card,
      liked: serverLiked,
      ...(ownEngagementLanded ? {} : { likeCount: Math.max(0, serverCount) }),
    }));
    recordEngagementFields(postId, {
      liked: serverLiked,
      ...(ownEngagementLanded ? {} : { likeCount: Math.max(0, serverCount) }),
    });
  } finally {
    likeInFlight.delete(postId);
    likeInFlightKind.delete(postId);
    likeServerCountLanded.delete(postId);
    likeOwnEngagementLanded.delete(postId);
  }
}

export async function repostPost(postId: string): Promise<void> {
  const existing = findPostInState(postId);
  const currentlyReposted = existing?.card.reposted ?? false;
  if (!requireAuthOrQueue({ kind: "repost", postId, label: currentlyReposted ? "remove repost" : "repost this post" })) return;
  if (repostInFlight.has(postId)) return;
  repostInFlight.add(postId);
  repostInFlightKind.set(postId, currentlyReposted ? "unrepost" : "repost");
  repostServerCountLanded.delete(postId);
  repostOwnEngagementLanded.delete(postId);
  const prevCount = existing?.card.repostCount ?? 0;
  const prevRecord = engagementRecordFor(postId);
  const optimisticReposted = !currentlyReposted;
  const delta = optimisticReposted ? 1 : -1;
  const optimisticCount = Math.max(0, prevCount + delta);
  patchPostCardAcrossStore(postId, (card) => ({
    ...card,
    reposted: optimisticReposted,
    repostCount: Math.max(0, card.repostCount + delta),
  }));
  recordEngagementFields(postId, { reposted: optimisticReposted, repostCount: optimisticCount });
  const optimisticSeq = engagementChangeSeq;
  try {
    const res = await requestJson(`/api/posts/${encodeURIComponent(postId)}/repost`, {
      method: currentlyReposted ? "DELETE" : "POST",
      parse: passThrough,
    });
    if (!res.ok) {
      const serverCountLanded = repostServerCountLanded.has(postId);
      patchPostCardAcrossStore(postId, (card) => card.reposted === currentlyReposted ? card : ({
        ...card,
        reposted: currentlyReposted,
        ...(serverCountLanded ? {} : { repostCount: Math.max(0, card.repostCount - delta) }),
      }));
      const liveCount = engagementRecordFor(postId)?.repostCount;
      updateEngagementRecord(postId, {
        reposted: { value: currentlyReposted, seq: prevRecord?.reposted?.seq ?? 0 },
        repostCount: liveCount && liveCount.seq > optimisticSeq ? liveCount : { value: prevCount, seq: prevRecord?.repostCount?.seq ?? 0 },
      });
      setErrorNotice(res.message);
      return;
    }
    const rec = isRecord(res.data) ? res.data : {};
    const serverReposted = typeof rec.reposted === "boolean" ? rec.reposted : optimisticReposted;
    const serverCount = typeof rec.repostCount === "number" ? rec.repostCount : optimisticCount;
    const ownEngagementLanded = repostOwnEngagementLanded.has(postId);
    patchPostCardAcrossStore(postId, (card) => ({
      ...card,
      reposted: serverReposted,
      ...(ownEngagementLanded ? {} : { repostCount: Math.max(0, serverCount) }),
    }));
    recordEngagementFields(postId, {
      reposted: serverReposted,
      ...(ownEngagementLanded ? {} : { repostCount: Math.max(0, serverCount) }),
    });
  } finally {
    repostInFlight.delete(postId);
    repostInFlightKind.delete(postId);
    repostServerCountLanded.delete(postId);
    repostOwnEngagementLanded.delete(postId);
  }
}

export async function loadExplore(queryOverride?: string): Promise<void> {
  const s = getStoreSnapshot();
  const q = queryOverride ?? s.exploreQuery;
  const viewerId = s.viewer?.accountId ?? null;
  const reqSeq = ++exploreRequestSeq;
  const engagementAtStart = captureEngagement();
  const deletionsAtStart = capturePostDeletions();
  const hidesAtStart = captureAuthorHides();
  const loadedQuery = q.trim().toLowerCase();
  const queryChanged = loadedQuery !== exploreLoadedQuery;
  exploreLoadedQuery = loadedQuery;
  setStoreState({
    exploreLoading: true,
    exploreLoadFailed: false,
    exploreQuery: q,
    ...(queryChanged
      ? { explore: { ...s.explore, posts: [], accounts: [], actors: [], organizations: [], tags: [] } }
      : {}),
  });
  const url = appendAnonymousModeParam(`/api/explore?q=${encodeURIComponent(q.trim())}`, s);
  const needMarkets = s.perps.length === 0;
  const marketsSeq = needMarkets ? ++marketsSnapshotSeq : marketsSnapshotSeq;
  const [res, mktRes] = await Promise.all([
    requestJson(url, {
      parse: (raw) => decodeExplore(raw, viewerId),
    }),
    needMarkets ? requestJson("/api/markets", { parse: passThrough }) : Promise.resolve(null),
  ]);
  if (reqSeq !== exploreRequestSeq) return;
  let marketPatch: Partial<Pick<ReturnType<typeof getStoreSnapshot>, "predictions" | "perps" | "positions">> = {};
  if (mktRes && mktRes.ok && isRecord(mktRes.data) && marketsSeq >= appliedMarketsSnapshotSeq) {
    appliedMarketsSnapshotSeq = marketsSeq;
    const rawPreds = arr(mktRes.data.predictions ?? mktRes.data.predictionMarkets);
    const rawPerps = arr(mktRes.data.perps ?? mktRes.data.perpMarkets);
    const predictions = rawPreds.map(decodePredictionMarket).filter((m): m is AppPredictionMarket => m !== null);
    const perps = rawPerps.map(decodePerpMarket).filter((m): m is AppPerpMarket => m !== null);
    if (mktRes.data.positions !== undefined) {
      const positions = decodePositions(mktRes.data.positions);
      syncAtRiskPositions(positions);
      marketPatch = { predictions, perps, positions };
    } else {
      marketPatch = { predictions, perps };
    }
  }
  if (res.ok) {
    exploreLoadedTag = null;
    const cur = getStoreSnapshot();
    const isBrowse = q.trim() === "";
    setStoreState({
      explore: {
        ...res.data,
        posts: dropAuthorsHiddenSince(
          dropPostsDeletedSince(preserveEngagementSince(res.data.posts, engagementAtStart), deletionsAtStart),
          hidesAtStart,
        ),
        accounts: res.data.accounts.filter((a) => !wasAuthorHiddenSince(a.handle, hidesAtStart)),
        actors: res.data.actors.filter((a) => !wasAuthorHiddenSince(a.username, hidesAtStart)),
      },
      ...(isBrowse && res.data.trending.length > 0 ? { rightRailTrending: res.data.trending } : {}),
      ...(isBrowse && res.data.articles.length > 0 ? { rightRailArticles: res.data.articles } : {}),
      exploreLoading: false,
      exploreLoadFailed: false,
      trendingLoading: false,
      ...marketPatch,
      ...(isBrowse ? {} : { rightRailTrending: cur.rightRailTrending, rightRailArticles: cur.rightRailArticles }),
    });
    return;
  }
  const afterExplore = getStoreSnapshot().explore;
  setStoreState({
    exploreLoading: false,
    trendingLoading: false,
    exploreLoadFailed:
      afterExplore.trending.length === 0 &&
      afterExplore.articles.length === 0 &&
      afterExplore.posts.length === 0 &&
      afterExplore.accounts.length === 0 &&
      afterExplore.tags.length === 0,
    ...marketPatch,
  });
  setErrorNotice(res.message);
}

export async function loadTrendingTag(tag: string): Promise<void> {
  const cleanTag = tag.trim();
  const loadedTag = cleanTag.toLowerCase();
  const s = getStoreSnapshot();
  const viewerId = s.viewer?.accountId ?? null;
  const reqSeq = ++exploreRequestSeq;
  const engagementAtStart = captureEngagement();
  const deletionsAtStart = capturePostDeletions();
  const hidesAtStart = captureAuthorHides();
  setStoreState({ activeTrendingTag: cleanTag, exploreQuery: cleanTag, exploreLoading: true, exploreLoadFailed: false });
  const url = appendAnonymousModeParam(`/api/trending/${encodeURIComponent(cleanTag)}`, s);
  const res = await requestJson(url, {
    parse: (raw) => decodeFeedPage(raw, viewerId),
  });
  if (reqSeq !== exploreRequestSeq) return;
  if (res.ok) {
    exploreLoadedTag = loadedTag;
    const cur = getStoreSnapshot();
    setStoreState({
      explore: {
        ...cur.explore,
        posts: dropAuthorsHiddenSince(
          dropPostsDeletedSince(preserveEngagementSince(res.data.items, engagementAtStart), deletionsAtStart),
          hidesAtStart,
        ),
        accounts: [],
        actors: [],
        organizations: [],
        tags: [],
      },
      exploreLoading: false,
      exploreLoadFailed: false,
    });
    return;
  }
  const cur = getStoreSnapshot();
  const keptExplore = exploreLoadedTag === loadedTag
    ? cur.explore
    : { ...cur.explore, posts: [], accounts: [], actors: [], organizations: [], tags: [] };
  setStoreState({
    exploreLoading: false,
    exploreLoadFailed:
      keptExplore.trending.length === 0 &&
      keptExplore.articles.length === 0 &&
      keptExplore.posts.length === 0 &&
      keptExplore.accounts.length === 0 &&
      keptExplore.tags.length === 0,
    ...(exploreLoadedTag === loadedTag ? {} : { explore: keptExplore }),
  });
  setErrorNotice(res.message);
}

export async function searchAccounts(query: string): Promise<{
  readonly accounts: ReadonlyArray<ExploreAccountHit>;
  readonly actors: ReadonlyArray<ExploreActorHit>;
} | null> {
  const trimmed = query.trim().replace(/^@/, "");
  if (!trimmed) return { accounts: [], actors: [] };
  const reqSeq = ++userSearchRequestSeq;
  const res = await requestJson(`/api/users/search?q=${encodeURIComponent(trimmed)}&limit=12`, {
    parse: decodeUsersSearch,
  });
  if (reqSeq !== userSearchRequestSeq) {
    return null;
  }
  if (!res.ok) {
    return { accounts: [], actors: [] };
  }
  return res.data;
}

export async function loadPositionsSilent(): Promise<void> {
  const resetsAtStart = accountResetSeq;
  if (!getStoreSnapshot().viewer) return;
  const marketsSeq = ++marketsSnapshotSeq;
  const res = await requestJson("/api/markets", { parse: passThrough });
  if (!res.ok || !isRecord(res.data) || marketsSeq < appliedMarketsSnapshotSeq) return;
  appliedMarketsSnapshotSeq = marketsSeq;
  const rawPreds = arr(res.data.predictions ?? res.data.predictionMarkets);
  const rawPerps = arr(res.data.perps ?? res.data.perpMarkets);
  const predictions = rawPreds.map(decodePredictionMarket).filter((m): m is AppPredictionMarket => m !== null);
  const perps = rawPerps.map(decodePerpMarket).filter((m): m is AppPerpMarket => m !== null);
  const positions = res.data.positions !== undefined ? decodePositions(res.data.positions) : getStoreSnapshot().positions;
  if (resetsAtStart !== accountResetSeq) return;
  syncAtRiskPositions(positions);
  setStoreState({ predictions, perps, positions });
}

function audienceToScope(audience: LeaderboardAudienceFilter): LeaderboardScope {
  return audience === "npcs" ? "characters" : "players";
}

export async function loadLeaderboard(options?: {
  readonly scope?: LeaderboardScope;
  readonly audience?: LeaderboardAudienceFilter;
  readonly timeframe?: LeaderboardTimeframe;
  readonly metric?: LeaderboardMetric;
  readonly page?: number;
  readonly pageSize?: number;
}): Promise<void> {
  const s = getStoreSnapshot();
  const audience = options?.audience ?? (options?.scope ? (options.scope === "characters" ? "npcs" : "traders") : s.leaderboardAudience);
  const scope = options?.scope ?? audienceToScope(audience);
  const timeframe = options?.timeframe ?? s.leaderboardTimeframe;
  const metric = options?.metric ?? s.leaderboardMetric;
  const page = Math.max(1, options?.page ?? s.leaderboardPage);
  const pageSize = options?.pageSize ?? 25;
  const reqSeq = ++leaderboardRequestSeq;
  setStoreState({
    leaderboardLoading: true,
    leaderboardLoadFailed: false,
    leaderboardAudience: audience,
    leaderboardTimeframe: timeframe,
    leaderboardScope: scope,
    leaderboardMetric: metric,
    leaderboardPage: page,
  });
  const params = new URLSearchParams({
    scope,
    metric,
    page: String(page),
    pageSize: String(pageSize),
  });
  if (audience === "all" || timeframe !== "ALL") {
    params.set("filter", audience);
    params.set("timeframe", timeframe);
  }
  const res = await requestJson(`/api/leaderboard?${params.toString()}`, {
    parse: (raw) => decodeLeaderboardPage(raw, scope, metric),
  });
  if (reqSeq !== leaderboardRequestSeq) return;
  if (res.ok) {
    leaderboardLoadedControls = {
      audience,
      timeframe,
      scope: res.data.scope,
      metric: res.data.metric,
      page: res.data.page,
    };
    setStoreState({
      leaderboard: res.data.entries,
      leaderboardAudience: audience,
      leaderboardTimeframe: timeframe,
      leaderboardScope: res.data.scope,
      leaderboardMetric: res.data.metric,
      leaderboardPage: res.data.page,
      leaderboardTotalPages: res.data.totalPages,
      leaderboardTotalCount: res.data.totalCount,
      leaderboardCurrentUser: res.data.currentUser,
      leaderboardLoading: false,
      leaderboardLoadFailed: false,
    });
    return;
  }
  setStoreState({
    leaderboardLoading: false,
    leaderboardLoadFailed: getStoreSnapshot().leaderboard.length === 0,
    leaderboardAudience: leaderboardLoadedControls.audience,
    leaderboardTimeframe: leaderboardLoadedControls.timeframe,
    leaderboardScope: leaderboardLoadedControls.scope,
    leaderboardMetric: leaderboardLoadedControls.metric,
    leaderboardPage: leaderboardLoadedControls.page,
  });
  setErrorNotice(res.message);
}

export async function jumpToMyLeaderboardRank(): Promise<void> {
  const s = getStoreSnapshot();
  if (!s.viewer) return;
  const params = new URLSearchParams({
    metric: s.leaderboardMetric,
    pageSize: "25",
  });
  if (s.leaderboardAudience === "all" || s.leaderboardTimeframe !== "ALL") {
    params.set("filter", s.leaderboardAudience === "npcs" ? "traders" : s.leaderboardAudience);
    params.set("timeframe", s.leaderboardTimeframe);
  }
  const res = await requestJson(`/api/leaderboard/me?${params.toString()}`, {
    parse: decodeLeaderboardPosition,
  });
  if (res.ok && res.data) {
    setStoreState({ leaderboardCurrentUser: res.data.entry });
    await loadLeaderboard({
      audience: s.leaderboardAudience === "npcs" ? "traders" : s.leaderboardAudience,
      timeframe: s.leaderboardTimeframe,
      metric: s.leaderboardMetric,
      page: res.data.page,
      pageSize: 25,
    });
    return;
  }
  if (!res.ok) {
    setErrorNotice(res.message);
  }
}

export async function loadEconomy(): Promise<void> {
  if (!getStoreSnapshot().viewer) return;
  const loadId = ++economyLoadCount;
  setStoreState({ economyLoading: true });
  const res = await requestJson("/api/economy/me", { parse: decodeEconomy });
  if (loadId !== economyLoadCount) return;
  if (res.ok) {
    setStoreState({
      economy: res.data.economy,
      ledger: res.data.ledger,
      economyLoading: false,
    });
    return;
  }
  setStoreState({ economyLoading: false });
  setErrorNotice(res.message);
}

export async function loadWorldStatus(): Promise<void> {
  const res = await requestJson("/api/world/status", { parse: decodeWorldStatus });
  if (res.ok && res.data) {
    setStoreState({ worldStatus: res.data });
  }
}

export function resetAccountLoads(): void {
  accountResetSeq += 1;
  notificationsLoadCount += 1;
  chatsLoadCount += 1;
  if (getStoreSnapshot().marketsLoading) void loadMarkets();
  exploreRequestSeq += 1;
  profileTradesLoadCount += 1;
  moderationChangeSeq += 1;
  economyLoadCount += 1;
  closedPositionsLoadCount += 1;
  pnlHistoryRequestSeq += 1;
  pnlHistoryEverLoaded = false;
  feedLoadedTab = "latest";
  authorHiddenAtSeq.clear();
  notificationsDroppedActors.clear();
  authorBlockedAtSeq.clear();
}

export async function loadPnlHistory(rangeOverride?: MarketTimeRange): Promise<void> {
  const s = getStoreSnapshot();
  if (!s.viewer) return;
  const range = rangeOverride ?? s.pnlTimeRange;
  const reqSeq = ++pnlHistoryRequestSeq;
  setStoreState({ pnlHistoryLoading: true, pnlTimeRange: range });
  const res = await requestJson(`/api/economy/me/pnl-history?range=${encodeURIComponent(range)}`, {
    parse: decodePnlHistory,
  });
  if (reqSeq !== pnlHistoryRequestSeq) return;
  if (res.ok) {
    pnlHistoryLoadedRange = range;
    pnlHistoryEverLoaded = true;
    setStoreState({ pnlHistory: res.data, pnlHistoryLoading: false });
    return;
  }
  setStoreState({ pnlHistoryLoading: false, pnlTimeRange: pnlHistoryLoadedRange });
  if (range !== pnlHistoryLoadedRange || !pnlHistoryEverLoaded) {
    setErrorNotice(res.message);
  }
}

export async function loadClosedPositions(): Promise<void> {
  if (!getStoreSnapshot().viewer) return;
  const loadId = ++closedPositionsLoadCount;
  setStoreState({ closedPositionsLoading: true, closedPositionsLoadFailed: false });
  const res = await requestJson("/api/markets/positions/closed?limit=50", {
    parse: decodeClosedPositions,
  });
  if (loadId !== closedPositionsLoadCount) return;
  if (res.ok) {
    setStoreState({ closedPositions: res.data, closedPositionsLoading: false, closedPositionsLoadFailed: false });
    return;
  }
  setStoreState({
    closedPositionsLoading: false,
    closedPositionsLoadFailed: getStoreSnapshot().closedPositions.length === 0,
  });
  setErrorNotice(res.message);
}

export async function loadMarketDetails(
  kind: "prediction" | "perp",
  id: string,
  rangeOverride?: MarketTimeRange,
): Promise<void> {
  const s = getStoreSnapshot();
  const viewerId = s.viewer?.accountId ?? null;
  const range = rangeOverride ?? s.marketTimeRange;
  const reqSeq = ++marketDetailsRequestSeq;
  const engagementAtStart = captureEngagement();
  const deletionsAtStart = capturePostDeletions();
  const hidesAtStart = captureAuthorHides();
  setStoreState({
    marketHistoryLoading: true,
    marketTradesLoading: true,
    marketTimeRange: range,
    ...(range !== s.marketTimeRange ? { marketHistory: [] } : {}),
  });
  const basePath = kind === "perp"
    ? `/api/markets/perp/${encodeURIComponent(id)}`
    : `/api/markets/predictions/${encodeURIComponent(id)}`;
  const feedUrl = appendAnonymousModeParam(
    kind === "perp"
      ? `/api/feed?ticker=${encodeURIComponent(id)}&limit=20`
      : `/api/feed?marketId=${encodeURIComponent(id)}&limit=20`,
    s,
  );
  const [histRes, tradesRes, socialRes] = await Promise.all([
    requestJson(`${basePath}/history?range=${encodeURIComponent(range)}&limit=200`, { parse: decodeMarketPriceHistory }),
    requestJson(`${basePath}/trades?limit=40`, { parse: decodeMarketTrades }),
    requestJson(feedUrl, { parse: (raw) => decodeFeedPage(raw, viewerId) }),
  ]);
  if (reqSeq !== marketDetailsRequestSeq) return;
  const latest = getStoreSnapshot();
  if (latest.selectedMarketKind !== kind || latest.selectedMarketId !== id) return;
  const keepLoaded = s.selectedMarketKind === kind && s.selectedMarketId === id;
  setStoreState({
    ...(range === latest.marketTimeRange
      ? { marketHistory: histRes.ok ? histRes.data : keepLoaded ? latest.marketHistory : [] }
      : {}),
    marketHistoryLoading: false,
    marketTrades: tradesRes.ok ? tradesRes.data : keepLoaded ? latest.marketTrades : [],
    marketTradesLoading: false,
    marketSocialPosts: socialRes.ok ? dropAuthorsHiddenSince(dropPostsDeletedSince(preserveEngagementSince(socialRes.data.items, engagementAtStart), deletionsAtStart), hidesAtStart) : keepLoaded ? latest.marketSocialPosts : [],
  });
  const failed = !histRes.ok ? histRes : !tradesRes.ok ? tradesRes : !socialRes.ok ? socialRes : null;
  if (failed) {
    setErrorNotice(failed.message);
  }
}

export async function setMarketTimeRange(range: MarketTimeRange): Promise<void> {
  const s = getStoreSnapshot();
  if (s.marketsViewMode === "terminal" && s.selectedMarketId) {
    await loadMarketDetails(s.selectedMarketKind, s.selectedMarketId, range);
    return;
  }
  if (range !== s.marketTimeRange) setStoreState({ marketTimeRange: range, marketHistory: [] });
}

export type PerpOrderMode = "open" | "add" | "reduce" | "flip";

export async function previewPerpOrder(
  ticker: string,
  side: "long" | "short",
  marginPts: number,
  leverage: number,
  mode?: PerpOrderMode,
): Promise<void> {
  if (!Number.isFinite(marginPts) || marginPts <= 0 || !Number.isFinite(leverage) || leverage < 1) {
    setStoreState({ perpPreview: null });
    return;
  }
  const collateralCents = Math.max(1, Math.round(marginPts * 100));
  const res = await requestJson("/api/markets/perp/preview", {
    method: "POST",
    body: {
      ticker,
      side,
      collateralCents,
      collateralPts: marginPts,
      leverage: Math.round(leverage),
      ...(mode ? { mode } : {}),
    },
    parse: decodePerpPreview,
  });
  const latest = getStoreSnapshot();
  if (latest.selectedMarketKind !== "perp" || latest.selectedMarketId?.toUpperCase() !== ticker.toUpperCase()) return;
  setStoreState({ perpPreview: res.ok ? res.data : null });
}

type MarketsLoadOutcome = {
  readonly ok: boolean;
  readonly superseded?: boolean;
  readonly message?: string;
};

let latestMarketsLoad: Promise<MarketsLoadOutcome> | undefined;

function startMarketsLoad(): Promise<MarketsLoadOutcome> {
  const marketsSeq = ++marketsSnapshotSeq;
  const load: Promise<MarketsLoadOutcome> = requestJson("/api/markets", { parse: passThrough }).then((response) => {
    if (latestMarketsLoad !== load) return { ok: false, superseded: true };
    if (marketsSeq < appliedMarketsSnapshotSeq) {
      setStoreState({ marketsLoading: false });
      return { ok: true };
    }
    const ok = applyMarketsResponse(response);
    if (ok) appliedMarketsSnapshotSeq = marketsSeq;
    return ok ? { ok: true } : { ok: false, message: response.ok ? "Markets unavailable" : response.message };
  });
  latestMarketsLoad = load;
  setStoreState({ marketsLoading: true });
  return load;
}

function applyMarketsResponse(mktRes: ApiResult<unknown>): boolean {
  const s = getStoreSnapshot();
  let predictions = s.predictions;
  let perps = s.perps;
  let positions = s.positions;
  if (mktRes.ok && isRecord(mktRes.data)) {
    const rawPreds = arr(mktRes.data.predictions ?? mktRes.data.predictionMarkets);
    const rawPerps = arr(mktRes.data.perps ?? mktRes.data.perpMarkets);
    predictions = rawPreds.map(decodePredictionMarket).filter((m): m is AppPredictionMarket => m !== null);
    perps = rawPerps.map(decodePerpMarket).filter((m): m is AppPerpMarket => m !== null);
    if (mktRes.data.positions !== undefined) {
      positions = decodePositions(mktRes.data.positions);
    }
  }
  syncAtRiskPositions(positions);
  let selectedMarketKind = s.selectedMarketKind;
  let selectedMarketId = s.selectedMarketId;
  let marketsViewMode = s.marketsViewMode;
  if (s.selectedTicker) {
    const matchedPerp = perps.find((p) => p.ticker.toUpperCase() === s.selectedTicker?.toUpperCase());
    if (matchedPerp) {
      selectedMarketKind = "perp";
      selectedMarketId = matchedPerp.ticker;
      marketsViewMode = "terminal";
    }
  }
  if (!selectedMarketId && marketsViewMode !== "terminal") {
    if (selectedMarketKind === "perp" && perps[0]) {
      selectedMarketId = perps[0].ticker;
    } else if (predictions[0]) {
      selectedMarketKind = "prediction";
      selectedMarketId = predictions[0].card.id;
    } else if (perps[0]) {
      selectedMarketKind = "perp";
      selectedMarketId = perps[0].ticker;
    }
  }
  setStoreState({
    marketsLoading: false,
    marketsViewMode,
    predictions,
    perps,
    positions,
    selectedMarketKind,
    selectedMarketId,
    ...(selectedMarketKind !== s.selectedMarketKind || selectedMarketId !== s.selectedMarketId
      ? { marketHistory: [], marketTrades: [], marketSocialPosts: [] }
      : {}),
  });
  if (s.route === "Markets" && !s.walletView && marketsViewMode === "terminal" && selectedMarketId) {
    const exists =
      selectedMarketKind === "perp"
        ? perps.some((p) => p.ticker.toUpperCase() === selectedMarketId?.toUpperCase())
        : predictions.some((p) => p.card.id === selectedMarketId);
    if (exists) {
      void loadMarketDetails(selectedMarketKind, selectedMarketId);
    }
  }
  return mktRes.ok && isRecord(mktRes.data);
}

export async function loadMarkets(): Promise<void> {
  const outcome = await startMarketsLoad();
  if (outcome.superseded) return;
  if (outcome.ok) {
    setStoreState({ marketsLoadFailed: false });
    return;
  }
  const s = getStoreSnapshot();
  setStoreState({
    marketsLoadFailed: s.predictions.length === 0 && s.perps.length === 0 && s.positions.length === 0,
  });
  setErrorNotice(outcome.message ?? "Markets unavailable");
}

export function selectMarket(kind: "prediction" | "perp", id: string): void {
  recordPublicView("Markets");
  setStoreState({
    selectedMarketKind: kind,
    selectedMarketId: id,
    selectedMarketSide: "YES",
    marketSideIntentSeq: getStoreSnapshot().marketSideIntentSeq + 1,
    selectedTicker: kind === "perp" ? id : null,
    marketsViewMode: "terminal",
    marketHistory: [],
    marketTrades: [],
    marketSocialPosts: [],
    perpPreview: null,
    tradeError: null,
  });
  if (typeof window !== "undefined") {
    const targetPath = kind === "perp"
      ? `/markets/perps/${encodeURIComponent(id)}`
      : `/markets/predictions/${encodeURIComponent(id)}`;
    if (window.location.pathname !== targetPath) {
      incrementSpaNavDepth();
      window.history.pushState(null, "", targetPath);
    }
    if (typeof window.scrollTo === "function") {
      window.scrollTo(0, 0);
    }
  }
  void loadMarketDetails(kind, id);
  if (kind === "perp") {
    void previewPerpOrder(id, "long", 10, 5, "open");
  }
}

export function openMarketsDashboard(): void {
  setStoreState({
    marketsViewMode: "dashboard",
    selectedTicker: null,
    perpPreview: null,
    tradeError: null,
  });
  if (typeof window !== "undefined") {
    if (window.location.pathname !== "/markets") {
      incrementSpaNavDepth();
      window.history.pushState(null, "", "/markets");
    }
    if (typeof window.scrollTo === "function") {
      window.scrollTo(0, 0);
    }
  }
}

function newIdempotencyKey(): string {
  if (typeof globalThis.crypto !== "undefined" && typeof globalThis.crypto.randomUUID === "function") {
    return globalThis.crypto.randomUUID();
  }
  return `web-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

async function executeTradeRequest({
  endpoint,
  body,
  headers,
  statusMessage,
  formatReceiptMessage,
}: {
  readonly endpoint: string;
  readonly body: unknown;
  readonly headers?: Readonly<Record<string, string>>;
  readonly statusMessage: string;
  readonly formatReceiptMessage?: (data: unknown) => string;
}): Promise<boolean> {
  const scopeAtSubmit = getStoreSnapshot();
  const viewerIdAtSubmit = scopeAtSubmit.viewer?.accountId ?? null;
  setStoreState({ tradeLoading: true, tradeError: null });
  const res = await requestJson(endpoint, { method: "POST", body, headers, parse: passThrough });
  const sameViewer = (getStoreSnapshot().viewer?.accountId ?? null) === viewerIdAtSubmit;
  if (!res.ok) {
    if (!sameViewer) {
      setStoreState({ tradeLoading: false });
      return false;
    }
    const latest = getStoreSnapshot();
    const sameMarketScope =
      latest.selectedMarketKind === scopeAtSubmit.selectedMarketKind &&
      (scopeAtSubmit.selectedMarketKind === "perp"
        ? latest.selectedMarketId?.toUpperCase() === scopeAtSubmit.selectedMarketId?.toUpperCase()
        : latest.selectedMarketId === scopeAtSubmit.selectedMarketId) &&
      latest.marketsViewMode === scopeAtSubmit.marketsViewMode &&
      latest.walletView === scopeAtSubmit.walletView;
    setStoreState({
      tradeLoading: false,
      ...(sameMarketScope ? { tradeError: res.message } : {}),
    });
    setErrorNotice(res.message);
    return false;
  }
  const curViewer = getStoreSnapshot().viewer;
  const bal = isRecord(res.data) && typeof res.data.balanceAfterCents === "number" ? res.data.balanceAfterCents : curViewer?.balanceCents;
  setStoreState({
    tradeLoading: false,
    ...(sameViewer && curViewer && bal !== undefined ? { viewer: { ...curViewer, balanceCents: bal } } : {}),
  });
  if (sameViewer) {
    setStatusNotice(formatReceiptMessage ? formatReceiptMessage(res.data) : statusMessage);
  }
  let refresh = startMarketsLoad();
  let refreshed = (await refresh).ok;
  while (latestMarketsLoad && refresh !== latestMarketsLoad) {
    refresh = latestMarketsLoad;
    refreshed = (await refresh).ok;
  }
  if (!refreshed && sameViewer) {
    setErrorNotice("Trade executed, but your positions could not be refreshed.");
  }
  return true;
}

export async function submitPredictionOrder(
  marketId: string,
  action: "Buy" | "Sell",
  side: "yes" | "no",
  amountPts: number,
  shareUnitsOverride?: number,
): Promise<boolean> {
  if (getStoreSnapshot().tradeLoading) return false;
  const computedShareUnits = action === "Sell"
    ? (shareUnitsOverride !== undefined ? Math.max(1, Math.round(shareUnitsOverride)) : Math.max(1, Math.round(amountPts * 100)))
    : undefined;
  if (
    !requireAuthOrQueue({
      kind: "trade_prediction",
      marketId,
      action,
      side,
      amountPts,
      ...(computedShareUnits !== undefined ? { shareUnits: computedShareUnits } : {}),
      label: `${action} ${side.toUpperCase()} prediction`,
    })
  ) {
    return false;
  }
  const endpoint = action === "Buy"
    ? `/api/markets/predictions/${encodeURIComponent(marketId)}/buy`
    : `/api/markets/predictions/${encodeURIComponent(marketId)}/sell`;
  const body = action === "Buy"
    ? { side, amountCents: Math.max(1, Math.round(amountPts * 100)), amountPts }
    : { side, shareUnits: computedShareUnits, shares: computedShareUnits };
  const ok = await executeTradeRequest({
    endpoint,
    body,
    headers: { "Idempotency-Key": newIdempotencyKey() },
    statusMessage: `${action} ${side.toUpperCase()} executed.`,
  });
  if (ok && getStoreSnapshot().walletView) {
    await Promise.all([loadEconomy(), loadClosedPositions(), loadPnlHistory()]);
  }
  return ok;
}

export async function submitPerpOrder(
  ticker: string,
  side: "long" | "short",
  marginPts: number,
  leverage: number,
  mode?: PerpOrderMode,
): Promise<boolean> {
  if (getStoreSnapshot().tradeLoading) return false;
  if (!requireAuthOrQueue({ kind: "trade_perp", ticker, side, marginPts, leverage, label: `open $${ticker} ${side} perp` })) {
    return false;
  }
  const roundedLeverage = Math.max(1, Math.round(leverage));
  const ok = await executeTradeRequest({
    endpoint: `/api/markets/perp/${encodeURIComponent(ticker)}/open`,
    body: {
      side,
      collateralCents: Math.max(1, Math.round(marginPts * 100)),
      collateralPts: marginPts,
      leverage: roundedLeverage,
      ...(mode ? { mode } : {}),
    },
    headers: { "Idempotency-Key": newIdempotencyKey() },
    statusMessage: `Opened $${ticker} ${side} ${roundedLeverage}x position.`,
    formatReceiptMessage: (data) => {
      const action = isRecord(data) ? str(data.action, "open") : "open";
      if (action === "add") return `Added to $${ticker} ${side} position.`;
      if (action === "flip") return `Flipped $${ticker} position to ${side} ${roundedLeverage}x.`;
      if (action === "reduce") return `Reduced $${ticker} position.`;
      return `Opened $${ticker} ${side} ${roundedLeverage}x position.`;
    },
  });
  if (ok && getStoreSnapshot().walletView) {
    await Promise.all([loadEconomy(), loadClosedPositions(), loadPnlHistory()]);
  }
  return ok;
}

export async function closePerpPosition(
  positionId: string,
  options?: { readonly sizeCents?: number; readonly closePct?: number },
): Promise<boolean> {
  if (!getStoreSnapshot().viewer || getStoreSnapshot().tradeLoading) return false;
  const body: Record<string, number> = {};
  if (options?.sizeCents !== undefined && options.sizeCents > 0) {
    body.sizeCents = Math.max(1, Math.round(options.sizeCents));
  }
  if (options?.closePct !== undefined && options.closePct > 0 && options.closePct <= 100) {
    body.closePct = options.closePct;
  }
  const ok = await executeTradeRequest({
    endpoint: `/api/markets/perp/positions/${encodeURIComponent(positionId)}/close`,
    body,
    headers: { "Idempotency-Key": newIdempotencyKey() },
    statusMessage: "Position closed.",
    formatReceiptMessage: (data) => {
      const isFull = isRecord(data) && typeof data.isFullClose === "boolean" ? data.isFullClose : true;
      return isFull ? "Position closed." : "Position partially closed.";
    },
  });
  if (ok && getStoreSnapshot().walletView) {
    await Promise.all([loadEconomy(), loadClosedPositions(), loadPnlHistory()]);
  }
  return ok;
}

export async function rebalancePerpPosition(order: PerpRebalanceOrderInput): Promise<void> {
  const mode = order.mode ?? order.action;
  if (mode === "reduce") {
    await closePerpPosition(order.positionId, {
      sizeCents: Math.max(1, Math.round(order.deltaNotionalPts * 100)),
    });
    return;
  }
  await submitPerpOrder(order.ticker, order.nextSide, order.marginPts, order.leverage, mode);
}

const chatReadSuccessCounts = new Map<string, number>();
let chatsReloadAppliedCount = 0;

export async function markChatRead(chatId: string): Promise<void> {
  const viewerId = getStoreSnapshot().viewer?.accountId;
  if (!viewerId) return;
  const cur = getStoreSnapshot();
  const target = cur.chats.find((c) => c.id === chatId);
  const prevUnreadCount = target?.unreadCount ?? 0;
  const successKey = `${viewerId}\n${chatId}`;
  const successesAtStart = chatReadSuccessCounts.get(successKey) ?? 0;
  const reloadsAtStart = chatsReloadAppliedCount;
  if (target && target.unreadCount > 0) {
    setStoreState({
      chats: cur.chats.map((c) => (c.id === chatId ? { ...c, unreadCount: 0 } : c)),
    });
  }
  const zeroedChat = prevUnreadCount > 0
    ? getStoreSnapshot().chats.find((c) => c.id === chatId)
    : undefined;
  const chatNotificationIds = new Set(
    cur.notifications
      .filter((n) => n.eventKind === "ChatMessage" && n.chatId === chatId && !n.item.read)
      .map((n) => n.item.id),
  );
  if (chatNotificationIds.size > 0) {
    captureNotificationIdsBeforeMutation();
  }
  const res = await requestJson(`/api/chats/${encodeURIComponent(chatId)}/read`, {
    method: "POST",
    body: {},
    parse: passThrough,
  });
  if (!res.ok) {
    if (prevUnreadCount > 0) {
      const latest = getStoreSnapshot();
      const current = latest.viewer?.accountId === viewerId
        ? latest.chats.find((c) => c.id === chatId)
        : undefined;
      if (current && current.unreadCount === 0 && current === zeroedChat && (chatReadSuccessCounts.get(successKey) ?? 0) === successesAtStart) {
        setStoreState({
          chats: latest.chats.map((c) => (c.id === chatId ? { ...c, unreadCount: prevUnreadCount } : c)),
        });
      }
    }
    return;
  }
  chatReadSuccessCounts.set(successKey, (chatReadSuccessCounts.get(successKey) ?? 0) + 1);
  const s = getStoreSnapshot();
  if (s.viewer?.accountId !== viewerId) return;
  const currentChat = s.chats.find((c) => c.id === chatId);
  if (currentChat && currentChat.unreadCount > 0 && chatsReloadAppliedCount === reloadsAtStart) {
    setStoreState({
      chats: s.chats.map((c) => (c.id === chatId ? { ...c, unreadCount: 0 } : c)),
    });
  }
  const mode = currentUiMode(s);
  const loadedUnread = s.notifications.filter((n) => isNotificationVisibleInMode(n, mode) && !n.item.read).length;
  const needsServerSync = s.unreadNotifications > loadedUnread;
  if (chatNotificationIds.size > 0) {
    let cleared = 0;
    const notifications = s.notifications.map((n) => {
      if (chatNotificationIds.has(n.item.id) && !n.item.read) {
        cleared += 1;
        return { ...n, item: { ...n.item, read: true } };
      }
      return n;
    });
    if (cleared > 0) {
      invalidateNotificationsLoads();
      setStoreState({
        notifications,
        unreadNotifications: Math.max(0, s.unreadNotifications - cleared),
      });
    }
  }
  if (needsServerSync) await loadNotifications();
}

let chatsLoadCount = 0;

export async function loadChats(loadMessages = true, preferredChatId?: string | null): Promise<boolean> {
  const viewerId = getStoreSnapshot().viewer?.accountId ?? "";
  if (!viewerId) return false;
  const loadId = ++chatsLoadCount;
  if (loadMessages) setStoreState({ chatsLoading: true, chatsLoadFailed: false });
  const [chatsRes, invitesRes] = await Promise.all([
    requestJson("/api/chats", { parse: (raw) => decodeChats(raw, viewerId) }),
    requestJson("/api/chats/invites", { parse: decodeAlphaInvites }),
  ]);
  if (loadId !== chatsLoadCount) return true;
  if (chatsRes.ok) chatsReloadAppliedCount += 1;
  const s = getStoreSnapshot();
  const nextChats = chatsRes.ok ? chatsRes.data : s.chats;
  const preferred = preferredChatId ?? s.selectedChatId;
  const selectedId = preferred && nextChats.some((c) => c.id === preferred)
    ? preferred
    : (nextChats[0]?.id ?? null);
  setStoreState({
    chatsLoading: false,
    chats: nextChats,
    chatsLoadFailed: !chatsRes.ok && nextChats.length === 0,
    selectedChatId: selectedId,
    ...(selectedId !== s.selectedChatId ? { chatMessages: [], chatMessagesLoadFailed: false } : {}),
    alphaInvites: invitesRes.ok ? invitesRes.data : s.alphaInvites,
  });
  if (!chatsRes.ok && loadMessages) {
    setErrorNotice(chatsRes.message);
  }
  if (loadMessages && selectedId) {
    const loaded = await loadChatMessages(selectedId);
    if (!loaded && getStoreSnapshot().selectedChatId === selectedId) {
      setErrorNotice("Failed to load messages. Please try again.");
    }
  }
  return chatsRes.ok;
}

let chatMessagesLoadCount = 0;

function isChatThreadVisible(): boolean {
  if (getStoreSnapshot().chatThreadOpen) return true;
  return typeof window !== "undefined"
    && typeof window.matchMedia === "function"
    && window.matchMedia("(min-width: 768px)").matches;
}

export function setChatThreadOpen(open: boolean): void {
  setStoreState({ chatThreadOpen: open });
}

export async function loadChatMessages(chatId: string): Promise<boolean> {
  const viewerId = getStoreSnapshot().viewer?.accountId ?? "";
  if (!viewerId) return false;
  const loadId = ++chatMessagesLoadCount;
  const res = await requestJson(`/api/chats/${encodeURIComponent(chatId)}/messages`, {
    parse: (raw) => decodeChatMessages(raw, viewerId),
  });
  if (loadId !== chatMessagesLoadCount) return true;
  if (!res.ok) {
    if (getStoreSnapshot().selectedChatId === chatId) {
      setStoreState({ chatMessagesLoadFailed: getStoreSnapshot().chatMessages.length === 0 });
    }
    return false;
  }
  if (getStoreSnapshot().selectedChatId === chatId) {
    setStoreState({ chatMessages: res.data, chatMessagesLoadFailed: false });
    if (res.data.length > 0 && isChatThreadVisible()) {
      await markChatRead(chatId);
    }
  }
  return true;
}

export async function selectChat(chatId: string): Promise<void> {
  const s = getStoreSnapshot();
  setStoreState({
    selectedChatId: chatId,
    chatThreadOpen: true,
    chatMessagesLoadFailed: false,
    ...(s.selectedChatId !== chatId ? { chatMessages: [] } : {}),
  });
  const loaded = await loadChatMessages(chatId);
  if (!loaded && getStoreSnapshot().selectedChatId === chatId) {
    setErrorNotice("Failed to load messages. Please try again.");
  }
}

export async function startDirectChat(targetHandleOrId: string): Promise<boolean> {
  if (!requireAuthOrQueue({ kind: "dm", handle: targetHandleOrId, label: `message @${targetHandleOrId}` })) return false;
  const viewerId = getStoreSnapshot().viewer?.accountId ?? "";
  const res = await requestJson("/api/chats/direct", {
    method: "POST",
    body: { targetHandleOrId, recipientHandleOrId: targetHandleOrId },
    parse: (raw) => decodeChats([isRecord(raw) && raw.chat ? raw.chat : raw], viewerId),
  });
  if (!res.ok) {
    setErrorNotice(res.message);
    return false;
  }
  const createdId = res.data[0]?.id ?? null;
  const current = getStoreSnapshot();
  if (current.route !== "Chats") {
    pushBrowserRoute("Chats", undefined, createdId ? `?chat=${encodeURIComponent(createdId)}` : "");
    sendNav({ type: "navigateTo", targetRoute: "Chats" });
    sendApp({ type: "navigateApp", targetRoute: "Chats" });
    setStoreState({
      route: "Chats",
      ...(createdId && createdId !== current.selectedChatId ? { selectedChatId: createdId, chatMessages: [] } : {}),
    });
  }
  await loadChats(false, createdId);
  const created = res.data[0] ?? null;
  if (created && getStoreSnapshot().viewer?.accountId === viewerId && !getStoreSnapshot().chats.some((c) => c.id === created.id)) {
    setStoreState({ chats: [created, ...getStoreSnapshot().chats] });
  }
  if (createdId) {
    await selectChat(createdId);
  }
  return true;
}

function chatRecordFromResponse(data: unknown): Record<string, unknown> {
  return isRecord(data) ? (isRecord(data.chat) ? data.chat : data) : {};
}

function decodeResponseChat(data: unknown, viewerId: string) {
  return decodeChats([chatRecordFromResponse(data)], viewerId)[0] ?? null;
}

export async function createGroupChat(title: string, memberHandles: ReadonlyArray<string>): Promise<boolean> {
  const viewerId = getStoreSnapshot().viewer?.accountId ?? "";
  if (!viewerId) return false;
  const res = await requestJson("/api/chats/group", {
    method: "POST",
    body: { title, memberHandles },
    parse: passThrough,
  });
  if (!res.ok) {
    setErrorNotice(res.message);
    return false;
  }
  const rec = isRecord(res.data) ? (isRecord(res.data.chat) ? res.data.chat : res.data) : {};
  const chatId = optStr(rec.id);
  const created = decodeChats([rec], viewerId)[0] ?? null;
  setStatusNotice(`Created group "${title}".`);
  await loadChats(false, chatId);
  if (created && getStoreSnapshot().viewer?.accountId === viewerId && !getStoreSnapshot().chats.some((c) => c.id === created.id)) {
    setStoreState({ chats: [created, ...getStoreSnapshot().chats] });
  }
  if (chatId) await selectChat(chatId);
  return true;
}

export async function inviteToGroupChat(chatId: string, targetHandleOrId: string): Promise<boolean> {
  if (!getStoreSnapshot().viewer) return false;
  const cleaned = targetHandleOrId.trim().replace(/^@/, "");
  if (!cleaned) return false;
  const res = await requestJson(`/api/chats/${encodeURIComponent(chatId)}/invite`, {
    method: "POST",
    body: { targetHandleOrId: cleaned },
    parse: passThrough,
  });
  if (!res.ok) {
    setErrorNotice(res.message);
    return false;
  }
  setStatusNotice(`Invited @${cleaned} to group.`);
  await loadChats();
  return true;
}

async function mutateAndClearGroupChat(
  path: string,
  method: "POST" | "DELETE",
  chatId: string,
  notice: string,
  body?: Record<string, unknown>,
): Promise<boolean> {
  if (!getStoreSnapshot().viewer) return false;
  const res = await requestJson(path, {
    method,
    ...(body ? { body } : {}),
    parse: passThrough,
  });
  if (!res.ok) {
    setErrorNotice(res.message);
    return false;
  }
  const s = getStoreSnapshot();
  setStoreState({
    selectedChatId: s.selectedChatId === chatId ? null : s.selectedChatId,
    chatMessages: s.selectedChatId === chatId ? [] : s.chatMessages,
  });
  setStatusNotice(notice);
  await loadChats();
  return true;
}

export function leaveGroupChat(chatId: string): Promise<boolean> {
  return mutateAndClearGroupChat(
    `/api/chats/${encodeURIComponent(chatId)}/leave`,
    "POST",
    chatId,
    "Left group chat.",
    {},
  );
}

export async function renameGroupChat(chatId: string, title: string): Promise<boolean> {
  const viewerId = getStoreSnapshot().viewer?.accountId ?? "";
  if (!viewerId) return false;
  const trimmed = title.trim();
  if (!trimmed) return false;
  const previousTitle = getStoreSnapshot().chats.find((c) => c.id === chatId)?.title ?? null;
  const res = await requestJson(`/api/chats/${encodeURIComponent(chatId)}`, {
    method: "PATCH",
    body: { title: trimmed },
    parse: passThrough,
  });
  if (!res.ok) {
    setErrorNotice(res.message);
    return false;
  }
  const rec = chatRecordFromResponse(res.data);
  const renamed = decodeResponseChat(res.data, viewerId);
  const renamedTitle =
    renamed && renamed.id === chatId && typeof rec.title === "string" && rec.title !== "" ? renamed.title : null;
  setStatusNotice(`Renamed group to "${trimmed}".`);
  await loadChats(false);
  const s = getStoreSnapshot();
  if (renamedTitle && s.viewer?.accountId === viewerId) {
    const arrival = s.chats.find((c) => c.id === chatId);
    if (arrival && arrival.title === previousTitle && arrival.title !== renamedTitle) {
      setStoreState({
        chats: s.chats.map((c) => (c.id === chatId ? { ...c, title: renamedTitle } : c)),
      });
    }
  }
  return true;
}

export async function removeGroupMember(chatId: string, targetHandleOrId: string): Promise<boolean> {
  if (!getStoreSnapshot().viewer) return false;
  const cleaned = targetHandleOrId.trim().replace(/^@/, "");
  if (!cleaned) return false;
  const res = await requestJson(`/api/chats/${encodeURIComponent(chatId)}/members/${encodeURIComponent(cleaned)}`, {
    method: "DELETE",
    parse: passThrough,
  });
  if (!res.ok) {
    setErrorNotice(res.message);
    return false;
  }
  setStatusNotice("Member removed from group.");
  const refreshed = await loadChats(false);
  if (!refreshed) {
    setErrorNotice("Member removed, but the member list failed to refresh.");
  }
  return true;
}

export async function transferGroupOwnership(chatId: string, newOwnerHandleOrId: string): Promise<boolean> {
  const viewerId = getStoreSnapshot().viewer?.accountId ?? "";
  if (!viewerId) return false;
  const cleaned = newOwnerHandleOrId.trim().replace(/^@/, "");
  if (!cleaned) return false;
  const res = await requestJson(`/api/chats/${encodeURIComponent(chatId)}/transfer`, {
    method: "POST",
    body: { newOwnerHandleOrId: cleaned },
    parse: passThrough,
  });
  if (!res.ok) {
    setErrorNotice(res.message);
    return false;
  }
  const transferred = decodeResponseChat(res.data, viewerId);
  setStatusNotice(`Transferred group ownership to @${cleaned}.`);
  await loadChats(false, chatId);
  if (transferred && transferred.id === chatId && getStoreSnapshot().viewer?.accountId === viewerId) {
    const current = getStoreSnapshot().chats.find((c) => c.id === chatId);
    if (current && current.isOwner) {
      setStoreState({
        chats: getStoreSnapshot().chats.map((c) => (c.id === chatId ? transferred : c)),
      });
    }
  }
  return true;
}

export function deleteGroupChat(chatId: string): Promise<boolean> {
  return mutateAndClearGroupChat(
    `/api/chats/${encodeURIComponent(chatId)}`,
    "DELETE",
    chatId,
    "Group chat deleted.",
  );
}

export async function sendChatMessage(chatId: string, content: string): Promise<boolean> {
  if (!getStoreSnapshot().viewer) return false;
  setStoreState({ chatSending: true });
  const res = await requestJson(`/api/chats/${encodeURIComponent(chatId)}/messages`, {
    method: "POST",
    body: { content },
    parse: passThrough,
  });
  setStoreState({ chatSending: false });
  if (!res.ok) {
    setErrorNotice(res.message);
    return false;
  }
  const stillOpen = getStoreSnapshot().selectedChatId === chatId;
  const [reloaded] = await Promise.all([stillOpen ? loadChatMessages(chatId) : true, loadChats(false)]);
  if (!reloaded) {
    setErrorNotice("Message sent, but the thread failed to refresh.");
  }
  return true;
}

export async function reactToChatMessage(messageId: string, emoji: string): Promise<void> {
  const s = getStoreSnapshot();
  if (!s.viewer || !s.selectedChatId) return;
  const chatId = s.selectedChatId;
  const viewerId = s.viewer.accountId;
  const res = await requestJson(
    `/api/chats/${encodeURIComponent(chatId)}/messages/${encodeURIComponent(messageId)}/reactions`,
    {
      method: "POST",
      body: { emoji },
      parse: passThrough,
    },
  );
  if (!res.ok) {
    setErrorNotice(res.message);
    return;
  }
  const reloaded = await loadChatMessages(chatId);
  if (!reloaded) {
    applyCommittedReaction(chatId, viewerId, messageId, emoji, res.data);
  }
}

function applyCommittedReaction(chatId: string, viewerId: string, messageId: string, emoji: string, data: unknown): void {
  const s = getStoreSnapshot();
  if (s.viewer?.accountId !== viewerId || s.selectedChatId !== chatId) return;
  const rec = isRecord(data) ? data : {};
  if (typeof rec.added !== "boolean") return;
  const added = rec.added;
  const committedEmoji = optStr(rec.emoji) ?? emoji;
  let changed = false;
  const chatMessages = s.chatMessages.map((message) => {
    if (message.id !== messageId) return message;
    const reactions = message.reactions ?? [];
    const existing = reactions.find((r) => r.emoji === committedEmoji);
    if (added) {
      if (existing?.reacted) return message;
      changed = true;
      return {
        ...message,
        reactions: existing
          ? reactions.map((r) => (r.emoji === committedEmoji ? { ...r, count: r.count + 1, reacted: true } : r))
          : [...reactions, { emoji: committedEmoji, count: 1, reacted: true }],
      };
    }
    if (!existing?.reacted) return message;
    changed = true;
    return {
      ...message,
      reactions: reactions
        .map((r) => (r.emoji === committedEmoji ? { ...r, count: r.count - 1, reacted: false } : r))
        .filter((r) => r.count > 0),
    };
  });
  if (changed) setStoreState({ chatMessages });
}

const respondingInviteIds = new Set<string>();

export async function respondGroupInvite(inviteId: string, accept: boolean): Promise<void> {
  if (!getStoreSnapshot().viewer) return;
  if (respondingInviteIds.has(inviteId)) return;
  respondingInviteIds.add(inviteId);
  try {
    const res = await requestJson(`/api/chats/invites/${encodeURIComponent(inviteId)}/respond`, {
      method: "POST",
      body: { accept },
      parse: passThrough,
    });
    if (!res.ok) {
      setErrorNotice(res.message);
      return;
    }
    setStatusNotice(accept ? "Joined group." : "Invite declined.");
    const cur = getStoreSnapshot();
    setStoreState({
      alphaInvites: cur.alphaInvites.filter((inv) => inv.id !== inviteId),
      notifications: cur.notifications.map((n) =>
        n.inviteId === inviteId ? { ...n, item: { ...n.item, read: true, invitePending: false } } : n,
      ),
    });
    const [refreshed] = await Promise.all([loadChats(cur.route === "Chats"), loadNotifications()]);
    if (accept && !refreshed) {
      setErrorNotice("Joined group, but the chat list failed to refresh.");
    }
  } finally {
    respondingInviteIds.delete(inviteId);
  }
}

let notificationsLoadCount = 0;
let notificationsMutationCount = 0;
let notificationsIdsBeforeMutation = new Set<string>();
const notificationsDroppedActors = new Map<string, number>();

function invalidateNotificationsLoads(): void {
  notificationsLoadCount += 1;
  notificationsMutationCount += 1;
}

function captureNotificationIdsBeforeMutation(): void {
  notificationsIdsBeforeMutation = new Set(getStoreSnapshot().notifications.map((n) => n.item.id));
}

function actorDroppedSince(n: AppNotification, mutationCountAtStart: number): boolean {
  const actor = n.item.actorHandle?.toLowerCase();
  return actor !== undefined && (notificationsDroppedActors.get(actor) ?? 0) > mutationCountAtStart;
}

function mergeNotificationsFromDiscardedRefetch(items: readonly AppNotification[], mutationCountAtStart: number): boolean {
  const s = getStoreSnapshot();
  const payloadIds = new Set(items.map((n) => n.item.id));
  const merged: AppNotification[] = [];
  for (const n of items) {
    const local = s.notifications.find((l) => l.item.id === n.item.id);
    if (local) {
      merged.push(local);
    } else if (!notificationsIdsBeforeMutation.has(n.item.id) && !actorDroppedSince(n, mutationCountAtStart)) {
      merged.push(n);
    }
  }
  for (const l of s.notifications) {
    if (!payloadIds.has(l.item.id)) merged.push(l);
  }
  if (merged.length === s.notifications.length && merged.every((n, i) => n === s.notifications[i])) return false;
  const mode = currentUiMode(s);
  setStoreState({
    notifications: merged,
    unreadNotifications: merged.filter((n) => isNotificationVisibleInMode(n, mode) && !n.item.read).length,
  });
  return true;
}

function dropActorNotifications(handle: string): void {
  const lower = handle.toLowerCase();
  const cur = getStoreSnapshot();
  const isActor = (n: AppNotification): boolean => n.item.actorHandle?.toLowerCase() === lower;
  const kept = cur.notifications.filter((n) => !isActor(n));
  if (kept.length === cur.notifications.length) return;
  captureNotificationIdsBeforeMutation();
  invalidateNotificationsLoads();
  notificationsDroppedActors.set(lower, notificationsMutationCount);
  const mode = currentUiMode(cur);
  const removedUnread = cur.notifications.filter((n) => isActor(n) && !n.item.read && isNotificationVisibleInMode(n, mode)).length;
  setStoreState({
    notifications: kept,
    unreadNotifications: Math.max(0, cur.unreadNotifications - removedUnread),
  });
}

export async function loadNotifications(): Promise<void> {
  const viewerId = getStoreSnapshot().viewer?.accountId ?? "";
  if (!viewerId) return;
  const loadId = ++notificationsLoadCount;
  const mutationCount = notificationsMutationCount;
  const resetsAtStart = accountResetSeq;
  setStoreState({ notificationsLoading: true, notificationsLoadFailed: false });
  const res = await requestJson("/api/notifications", { parse: decodeNotifications });
  if (resetsAtStart !== accountResetSeq) return;
  if (loadId !== notificationsLoadCount) {
    if (getStoreSnapshot().viewer?.accountId !== viewerId) return;
    setStoreState({ notificationsLoading: false });
    if (mutationCount !== notificationsMutationCount && res.ok && mergeNotificationsFromDiscardedRefetch(res.data.items, mutationCount)) {
      void loadNotifications();
    }
    return;
  }
  if (res.ok) {
    setStoreState({
      notifications: res.data.items,
      unreadNotifications: res.data.unreadCount,
      notificationsLoading: false,
      notificationsLoadFailed: false,
    });
    return;
  }
  setStoreState({
    notificationsLoading: false,
    notificationsLoadFailed: getStoreSnapshot().notifications.length === 0,
  });
  setErrorNotice(res.message);
}

export async function markNotificationRead(notificationId: string): Promise<void> {
  if (!getStoreSnapshot().viewer) return;
  const cur = getStoreSnapshot();
  const target = cur.notifications.find((n) => n.item.id === notificationId);
  if (!target || target.item.read) return;
  captureNotificationIdsBeforeMutation();
  setStoreState({
    notifications: cur.notifications.map((n) =>
      n.item.id === notificationId ? { ...n, item: { ...n.item, read: true } } : n,
    ),
    unreadNotifications: Math.max(0, cur.unreadNotifications - 1),
  });
  const res = await requestJson("/api/notifications/read", {
    method: "POST",
    body: { notificationIds: [notificationId] },
    parse: passThrough,
  });
  if (!res.ok) {
    const latest = getStoreSnapshot();
    const current = latest.notifications.find((n) => n.item.id === notificationId);
    if (current?.item.read) {
      setStoreState({
        notifications: latest.notifications.map((n) =>
          n.item.id === notificationId ? { ...n, item: { ...n.item, read: false } } : n,
        ),
        unreadNotifications: latest.unreadNotifications + 1,
      });
    }
    setErrorNotice(res.message);
    return;
  }
  if (res.ok) {
    invalidateNotificationsLoads();
    const s = getStoreSnapshot();
    setStoreState({
      notifications: s.notifications.map((n) =>
        n.item.id === notificationId ? { ...n, item: { ...n.item, read: true } } : n,
      ),
    });
    if (isRecord(res.data) && typeof res.data.unreadCount === "number") {
      setStoreState({ unreadNotifications: res.data.unreadCount });
    }
  }
}

export async function markAllNotificationsRead(): Promise<void> {
  const initial = getStoreSnapshot();
  const accountId = initial.viewer?.accountId;
  if (!accountId) return;
  const mode = currentUiMode(initial);
  captureNotificationIdsBeforeMutation();
  invalidateNotificationsLoads();
  const res = await requestJson("/api/notifications/read", {
    method: "POST",
    body: {},
    parse: passThrough,
  });
  const s = getStoreSnapshot();
  if (s.viewer?.accountId !== accountId) return;
  if (!res.ok) {
    setErrorNotice(res.message);
    return;
  }
  invalidateNotificationsLoads();
  if (currentUiMode(s) !== mode) {
    await loadNotifications();
    return;
  }
  const notifications = s.notifications.map((n) =>
    isNotificationVisibleInMode(n, mode) ? { ...n, item: { ...n.item, read: true } } : n,
  );
  setStoreState({
    notifications,
    unreadNotifications: notifications.filter((n) => isNotificationVisibleInMode(n, mode) && !n.item.read).length,
  });
}

export async function clearNotifications(): Promise<void> {
  const accountId = getStoreSnapshot().viewer?.accountId;
  if (!accountId) return;
  captureNotificationIdsBeforeMutation();
  const idsBeforeClear = new Set(notificationsIdsBeforeMutation);
  const res = await requestJson("/api/notifications", {
    method: "DELETE",
    parse: passThrough,
  });
  if (getStoreSnapshot().viewer?.accountId !== accountId) return;
  if (!res.ok) {
    setErrorNotice(res.message);
    return;
  }
  invalidateNotificationsLoads();
  const landed = getStoreSnapshot().notifications;
  const landedPredatesClear = landed.some((n) => idsBeforeClear.has(n.item.id));
  const arrivedDuringClear = landedPredatesClear ? [] : landed.filter((n) => !idsBeforeClear.has(n.item.id));
  setStoreState({
    notifications: arrivedDuringClear,
    unreadNotifications: arrivedDuringClear.filter((n) => !n.item.read).length,
  });
  setStatusNotice("Notifications cleared.");
}

let profileLoadCount = 0;

export async function loadProfile(handleOrSelf?: string | null): Promise<void> {
  const s = getStoreSnapshot();
  const handle = (handleOrSelf ?? s.profileHandle ?? s.viewer?.handle ?? "").replace(/^@/, "").trim();
  if (!handle) {
    setStoreState({
      profileBundle: null,
      profileLoadFailed: false,
      profileHandle: null,
      profileReplies: [],
      profileRepliesLoadFailed: false,
      profileLikes: [],
      profileLikesLoadFailed: false,
      profileTrades: [],
      profileTradesLoadFailed: false,
      profileLoading: false,
    });
    return;
  }
  const loadId = ++profileLoadCount;
  const engagementAtStart = captureEngagement();
  const deletionsAtStart = capturePostDeletions();
  const hidesAtStart = captureAuthorHides();
  const blocksAtStart = captureAuthorBlocks();
  const lower = handle.toLowerCase();
  const bundle = s.profileBundle;
  const sameProfile =
    bundle !== null &&
    (bundle.summary.handle.toLowerCase() === lower ||
      bundle.id.toLowerCase() === lower ||
      bundle.orgMeta?.ticker?.toLowerCase() === lower);
  const followSeqAtStart = followSeqSnapshot(bundle && sameProfile ? profileIdentityKeys(bundle) : [lower]);
  const followCommitAtStart = followCommitSeq;
  setStoreState({
    profileLoading: true,
    profileLoadFailed: false,
    profileHandle: handle,
    ...(sameProfile ? {} : { profileBundle: null, profileReplies: [], profileRepliesLoadFailed: false, profileLikes: [], profileLikesLoadFailed: false, profileTrades: [], profileTradesLoadFailed: false }),
  });
  const url = appendAnonymousModeParam(`/api/users/${encodeURIComponent(handle)}`, s);
  const res = await requestJson(url, {
    parse: (raw) => decodeProfileBundle(raw, s.viewer?.accountId ?? null),
  });
  if (loadId !== profileLoadCount || getStoreSnapshot().profileHandle?.toLowerCase() !== handle.toLowerCase()) return;
  if (res.ok && res.data) {
    const fetched = sameProfile ? preserveFollowSince(res.data, lower, followSeqAtStart) : res.data;
    if (fetched === res.data) {
      profileBundleGen += 1;
    }
    const droppedOwnPosts = fetched.posts.filter(
      (post) => wasPostDeletedSince(post.card.id, deletionsAtStart)
        && post.card.authorHandle.toLowerCase() === fetched.summary.handle.toLowerCase(),
    ).length;
    profileCountHandle = fetched.summary.handle.toLowerCase();
    profileCountLandedAtSeq = postDeleteOrderSeq;
    const ownerBlockedSince = wasAuthorBlockedSince(fetched.summary.handle, blocksAtStart)
      && isAuthorBlockedNow(fetched.summary.handle);
    const ownerHiddenSince = wasAuthorHiddenSince(fetched.summary.handle, hidesAtStart);
    const moderated = ownerHiddenSince ? preserveModerationSince(fetched, hidesAtStart) : fetched;
    setStoreState({
      profileBundle: {
        ...moderated,
        posts: dropAuthorsHiddenSince(
          dropPostsDeletedSince(preserveEngagementSince(moderated.posts, engagementAtStart), deletionsAtStart),
          hidesAtStart,
          moderated.summary.handle,
        ),
        postsCount: ownerHiddenSince ? 0 : Math.max(0, fetched.postsCount - droppedOwnPosts),
        ...(ownerBlockedSince ? { tradeCount: null, openPositionCount: null, positions: [] } : {}),
      },
      profileLoading: false,
      profileLoadFailed: false,
    });
    const followCommittedDuringLoad =
      profileIdentityKeys(res.data).some((key) => (followCommittedAtSeq.get(key) ?? 0) > followCommitAtStart) ||
      (res.data.summary.isOwnProfile && followCommitSeq > followCommitAtStart);
    if (followCommittedDuringLoad && fetched === res.data) {
      void loadProfile(res.data.summary.handle);
    }
    return;
  }
  const cur = getStoreSnapshot().profileBundle;
  if (!res.ok && res.status !== 404 && cur !== null && cur.summary.handle.toLowerCase() === handle.toLowerCase()) {
    setStoreState({ profileLoading: false, profileLoadFailed: false });
    setErrorNotice(res.message);
    return;
  }
  setStoreState({ profileBundle: null, profileLoading: false, profileLoadFailed: !res.ok && res.status !== 404 });
  setErrorNotice(res.ok ? "Profile not found" : res.message);
}

let profileRepliesLoadCount = 0;

export async function loadProfileReplies(handleOrSelf?: string | null): Promise<void> {
  const s = getStoreSnapshot();
  const handle = (handleOrSelf ?? s.profileBundle?.summary.handle ?? s.profileHandle ?? s.viewer?.handle ?? "").replace(/^@/, "").trim();
  if (!handle) return;
  const loadId = ++profileRepliesLoadCount;
  const engagementAtStart = captureEngagement();
  const deletionsAtStart = capturePostDeletions();
  const hidesAtStart = captureAuthorHides();
  const viewerId = s.viewer?.accountId ?? null;
  setStoreState({ profileRepliesLoading: true, profileRepliesLoadFailed: false });
  const url = appendAnonymousModeParam(
    `/api/posts?authorHandle=${encodeURIComponent(handle)}&filter=replies&limit=40`,
    s,
  );
  const res = await requestJson(url, {
    parse: (raw) => decodeFeedPage(raw, viewerId),
  });
  if (loadId !== profileRepliesLoadCount) return;
  if (!isProfileHandleCurrent(handle)) {
    setStoreState({ profileRepliesLoading: false });
    return;
  }
  if (res.ok) {
    setStoreState({ profileReplies: dropAuthorsHiddenSince(dropPostsDeletedSince(preserveEngagementSince(res.data.items, engagementAtStart), deletionsAtStart), hidesAtStart), profileRepliesLoading: false, profileRepliesLoadFailed: false });
    return;
  }
  setStoreState({ profileRepliesLoading: false, profileRepliesLoadFailed: getStoreSnapshot().profileReplies.length === 0 });
  setErrorNotice(res.message);
}

function isProfileHandleCurrent(handle: string): boolean {
  const cur = getStoreSnapshot();
  const lower = handle.toLowerCase();
  const bundle = cur.profileBundle;
  const bundleMatches = (key: string | null) =>
    bundle !== null &&
    key !== null &&
    (bundle.summary.handle.toLowerCase() === key || bundle.id.toLowerCase() === key || bundle.orgMeta?.ticker?.toLowerCase() === key);
  return (
    cur.route === "Profile" &&
    (cur.profileHandle?.toLowerCase() === lower || (bundleMatches(lower) && (cur.profileHandle === null || bundleMatches(cur.profileHandle.toLowerCase()))))
  );
}

let profileLikesLoadCount = 0;

export async function loadProfileLikes(handleOrSelf?: string | null): Promise<void> {
  const s = getStoreSnapshot();
  const handle = (handleOrSelf ?? s.profileBundle?.summary.handle ?? s.profileHandle ?? s.viewer?.handle ?? "").replace(/^@/, "").trim();
  if (!handle) return;
  const loadId = ++profileLikesLoadCount;
  const engagementAtStart = captureEngagement();
  const deletionsAtStart = capturePostDeletions();
  const hidesAtStart = captureAuthorHides();
  const viewerId = s.viewer?.accountId ?? null;
  setStoreState({ profileLikesLoading: true, profileLikesLoadFailed: false });
  const url = appendAnonymousModeParam(`/api/users/${encodeURIComponent(handle)}/likes?limit=40`, s);
  const res = await requestJson(url, {
    parse: (raw) => decodeFeedPage(raw, viewerId),
  });
  if (loadId !== profileLikesLoadCount) return;
  if (!isProfileHandleCurrent(handle)) {
    setStoreState({ profileLikesLoading: false });
    return;
  }
  if (res.ok) {
    setStoreState({ profileLikes: dropAuthorsHiddenSince(dropPostsDeletedSince(preserveEngagementSince(res.data.items, engagementAtStart), deletionsAtStart), hidesAtStart), profileLikesLoading: false, profileLikesLoadFailed: false });
    return;
  }
  setStoreState({ profileLikesLoading: false, profileLikesLoadFailed: getStoreSnapshot().profileLikes.length === 0 });
  setErrorNotice(res.message);
}

let profileTradesLoadCount = 0;

export async function loadProfileTrades(handleOrSelf?: string | null): Promise<void> {
  const s = getStoreSnapshot();
  const handle = (handleOrSelf ?? s.profileBundle?.summary.handle ?? s.profileHandle ?? s.viewer?.handle ?? "").replace(/^@/, "").trim();
  if (!handle) return;
  const loadId = ++profileTradesLoadCount;
  const blocksAtStart = captureAuthorBlocks();
  setStoreState({ profileTradesLoading: true, profileTradesLoadFailed: false });
  const res = await requestJson(`/api/users/${encodeURIComponent(handle)}/trades?limit=50`, {
    parse: decodeMarketTrades,
  });
  if (loadId !== profileTradesLoadCount) return;
  if (!isProfileHandleCurrent(handle)) {
    setStoreState({ profileTradesLoading: false });
    return;
  }
  if (res.ok) {
    const ownerBlockedSince = wasAuthorBlockedSince(handle, blocksAtStart) && isAuthorBlockedNow(handle);
    setStoreState({ profileTrades: ownerBlockedSince ? [] : res.data, profileTradesLoading: false, profileTradesLoadFailed: false });
    return;
  }
  setStoreState({ profileTradesLoading: false, profileTradesLoadFailed: getStoreSnapshot().profileTrades.length === 0 });
  setErrorNotice(res.message);
}

export async function loadMoreProfilePosts(): Promise<void> {
  const s = getStoreSnapshot();
  const bundle = s.profileBundle;
  if (!bundle || !bundle.postsNextCursor || s.profileLoading || s.profileLoadingMore) return;
  const loadId = profileLoadCount;
  const engagementAtStart = captureEngagement();
  const deletionsAtStart = capturePostDeletions();
  const hidesAtStart = captureAuthorHides();
  setStoreState({ profileLoadingMore: true });
  const url = appendAnonymousModeParam(
    `/api/users/${encodeURIComponent(bundle.summary.handle)}?cursor=${encodeURIComponent(bundle.postsNextCursor)}`,
    s,
  );
  const res = await requestJson(url, {
    parse: (raw) => decodeProfileBundle(raw, s.viewer?.accountId ?? null),
  });
  if (loadId !== profileLoadCount) {
    setStoreState({ profileLoadingMore: false });
    return;
  }
  if (res.ok && res.data) {
    const latest = getStoreSnapshot().profileBundle;
    if (latest && latest.id === res.data.id) {
      const ownerHiddenSince = wasAuthorHiddenSince(latest.summary.handle, hidesAtStart);
      setStoreState({
        profileBundle: {
          ...latest,
          posts: appendUniquePosts(latest.posts, dropAuthorsHiddenSince(
            dropPostsDeletedSince(preserveEngagementSince(res.data.posts, engagementAtStart), deletionsAtStart),
            hidesAtStart,
            latest.summary.handle,
          )),
          postsNextCursor: ownerHiddenSince ? null : res.data.postsNextCursor,
        },
        profileLoadingMore: false,
      });
      return;
    }
    setStoreState({ profileLoadingMore: false });
    return;
  }
  setStoreState({ profileLoadingMore: false });
  setErrorNotice(res.ok ? "Profile not found" : res.message);
}

let followListLoadCount = 0;

export async function loadFollowList(handle: string, kind: "followers" | "following"): Promise<void> {
  const loadId = ++followListLoadCount;
  setStoreState({
    followListHandle: handle,
    followListKind: kind,
    followListItems: [],
    followListLoading: true,
    followListError: null,
  });
  const res = await requestJson(`/api/users/${encodeURIComponent(handle)}/${kind}`, {
    parse: decodeFollowList,
  });
  if (loadId !== followListLoadCount) return;
  if (res.ok) {
    setStoreState({ followListItems: res.data, followListLoading: false });
    return;
  }
  setStoreState({ followListLoading: false, followListError: res.message });
  setErrorNotice(res.message);
}

export function closeFollowList(): void {
  followListLoadCount += 1;
  setStoreState({ followListKind: null, followListHandle: null, followListItems: [], followListLoading: false, followListError: null });
}

export async function loadModerationLists(): Promise<void> {
  const viewer = getStoreSnapshot().viewer;
  if (!viewer) return;
  const loadId = ++moderationLoadCount;
  const changeSeqAtStart = moderationChangeSeq;
  setStoreState({ moderationLoading: true, blockedAccountsLoadFailed: false, mutedAccountsLoadFailed: false });
  const [blockedRes, mutedRes] = await Promise.all([
    requestJson("/api/moderation/blocks", { parse: decodeModerationList }),
    requestJson("/api/moderation/mutes", { parse: decodeModerationList }),
  ]);
  if (loadId !== moderationLoadCount) return;
  if (changeSeqAtStart !== moderationChangeSeq || getStoreSnapshot().viewer?.accountId !== viewer.accountId) {
    setStoreState({ moderationLoading: false });
    return;
  }
  const cur = getStoreSnapshot();
  const nextBlocked = blockedRes.ok ? blockedRes.data : cur.blockedAccounts;
  const nextMuted = mutedRes.ok ? mutedRes.data : cur.mutedAccounts;
  setStoreState({
    moderationLoading: false,
    blockedAccounts: nextBlocked,
    mutedAccounts: nextMuted,
    blockedAccountsLoadFailed: !blockedRes.ok && nextBlocked.length === 0,
    mutedAccountsLoadFailed: !mutedRes.ok && nextMuted.length === 0,
  });
  const failed = !blockedRes.ok ? blockedRes : !mutedRes.ok ? mutedRes : null;
  if (failed) {
    setErrorNotice(failed.message);
  }
}

export async function updateOwnProfile(payload: {
  readonly displayName?: string;
  readonly bio?: string;
  readonly avatarUrl?: string | null;
  readonly bannerUrl?: string | null;
}): Promise<boolean> {
  const s = getStoreSnapshot();
  if (!s.viewer) return false;
  const res = await requestJson("/api/users/me", {
    method: "PATCH",
    body: payload,
    parse: passThrough,
  });
  const currentViewer = getStoreSnapshot().viewer;
  if (!currentViewer || currentViewer.accountId !== s.viewer.accountId) return false;
  if (!res.ok) {
    setErrorNotice(res.message);
    return false;
  }
  const rec = isRecord(res.data) ? res.data : {};
  const nextDisplayName = str(rec.displayName, payload.displayName ?? currentViewer.displayName);
  const nextBio = str(rec.bio, payload.bio ?? currentViewer.bio);
  const nextAvatar = optStr(rec.avatarUrl) ?? (payload.avatarUrl !== undefined ? payload.avatarUrl : currentViewer.avatarUrl);
  const nextBanner = optStr(rec.bannerUrl) ?? (payload.bannerUrl !== undefined ? payload.bannerUrl : currentViewer.bannerUrl);
  setStoreState({
    viewer: {
      ...currentViewer,
      displayName: nextDisplayName,
      bio: nextBio,
      avatarUrl: nextAvatar,
      bannerUrl: nextBanner,
    },
  });
  const cur = getStoreSnapshot();
  if (cur.profileBundle?.summary.isOwnProfile && cur.profileBundle.summary.handle.toLowerCase() === s.viewer.handle.toLowerCase()) {
    const nextSummary = { ...cur.profileBundle.summary, displayName: nextDisplayName };
    if (nextBio) nextSummary.bio = nextBio;
    else delete nextSummary.bio;
    if (nextAvatar) nextSummary.avatarUrl = nextAvatar;
    else delete nextSummary.avatarUrl;
    if (nextBanner) nextSummary.bannerUrl = nextBanner;
    else delete nextSummary.bannerUrl;
    setStoreState({ profileBundle: { ...cur.profileBundle, summary: nextSummary } });
  }
  setStatusNotice("Profile updated.");
  if (cur.route === "Profile" && cur.profileBundle?.summary.isOwnProfile) {
    await loadProfile(currentViewer.handle);
    if (getStoreSnapshot().profileReplies.length > 0) {
      await loadProfileReplies(currentViewer.handle);
    }
  }
  return true;
}

function patchFollowAcrossStore(handle: string, nextFollowing: boolean, optimisticBundleHandle?: string | null, optimisticBundleGen?: number): void {
  const lower = handle.toLowerCase();
  const cur = getStoreSnapshot();
  const viewerHandle = cur.viewer?.handle.toLowerCase() ?? "";
  const bundleKeys = cur.profileBundle ? profileIdentityKeys(cur.profileBundle) : [];
  bumpFollowChangeSeq([
    lower,
    ...(bundleKeys.includes(lower) ? bundleKeys : []),
    ...(viewerHandle ? [viewerHandle] : []),
  ]);
  const profileMatches = Boolean(cur.profileBundle && cur.profileBundle.summary.handle.toLowerCase() === lower);
  const viewingOwnProfile = Boolean(cur.profileBundle?.summary.isOwnProfile && lower !== viewerHandle);
  const sameBundleAsOptimistic = optimisticBundleHandle === undefined
    || (cur.profileBundle !== null && cur.profileBundle.summary.handle.toLowerCase() === optimisticBundleHandle);
  const bundleReplacedSinceOptimistic = optimisticBundleGen !== undefined && optimisticBundleGen !== profileBundleGen;
  const delta = nextFollowing ? 1 : -1;
  const patchPostAuthor = (p: AppPost): AppPost =>
    p.card.authorHandle.toLowerCase() === lower ? { ...p, card: { ...p.card, isFollowingAuthor: nextFollowing } } : p;
  const patchPosts = (list: ReadonlyArray<AppPost>) => list.map(patchPostAuthor);

  let nextProfileBundle = cur.profileBundle;
  if (cur.profileBundle) {
    const nextPosts = patchPosts(cur.profileBundle.posts);
    if (profileMatches) {
      const countDelta = cur.profileBundle.summary.isFollowing === nextFollowing ? 0 : delta;
      nextProfileBundle = {
        ...cur.profileBundle,
        posts: nextPosts,
        summary: {
          ...cur.profileBundle.summary,
          isFollowing: nextFollowing,
          followersCount: Math.max(0, cur.profileBundle.summary.followersCount + countDelta),
        },
      };
    } else if (viewingOwnProfile) {
      nextProfileBundle = {
        ...cur.profileBundle,
        posts: nextPosts,
        summary: {
          ...cur.profileBundle.summary,
          followingCount: sameBundleAsOptimistic && !bundleReplacedSinceOptimistic
            ? Math.max(0, cur.profileBundle.summary.followingCount + delta)
            : cur.profileBundle.summary.followingCount,
        },
      };
    } else {
      nextProfileBundle = {
        ...cur.profileBundle,
        posts: nextPosts,
      };
    }
  }

  setStoreState({
    profileBundle: nextProfileBundle,
    profileReplies: patchPosts(cur.profileReplies),
    profileLikes: patchPosts(cur.profileLikes),
    marketSocialPosts: patchPosts(cur.marketSocialPosts),
    activeThread: cur.activeThread
      ? {
          post: patchPostAuthor(cur.activeThread.post),
          parentPost: cur.activeThread.parentPost ? patchPostAuthor(cur.activeThread.parentPost) : null,
          ancestors: patchPosts(cur.activeThread.ancestors),
          replies: patchPosts(cur.activeThread.replies),
        }
      : null,
    explore: {
      ...cur.explore,
      posts: patchPosts(cur.explore.posts),
      accounts: cur.explore.accounts.map((a) =>
        a.handle.toLowerCase() === lower ? { ...a, viewerFollows: nextFollowing } : a,
      ),
      actors: cur.explore.actors.map((a) =>
        a.username.toLowerCase() === lower ? { ...a, viewerFollows: nextFollowing } : a,
      ),
    },
    followListItems: cur.followListItems.map((item) =>
      item.handle.toLowerCase() === lower ? { ...item, viewerFollows: nextFollowing } : item,
    ),
    leaderboard: cur.leaderboard.map((row) =>
      row.handle.toLowerCase() === lower ? { ...row, isFollowing: nextFollowing } : row,
    ),
    feedPosts: patchPosts(cur.feedPosts),
  });
}

export async function toggleFollow(handle: string, currentlyFollowing?: boolean): Promise<void> {
  const s = getStoreSnapshot();
  const lower = handle.toLowerCase();
  const inferred = currentlyFollowing
    ?? (s.profileBundle?.summary.handle.toLowerCase() === lower ? s.profileBundle.summary.isFollowing : undefined)
    ?? s.followListItems.find((item) => item.handle.toLowerCase() === lower)?.viewerFollows
    ?? s.leaderboard.find((row) => row.handle.toLowerCase() === lower)?.isFollowing
    ?? s.explore.accounts.find((a) => a.handle.toLowerCase() === lower)?.viewerFollows
    ?? s.explore.actors.find((a) => a.username.toLowerCase() === lower)?.viewerFollows
    ?? s.feedPosts.find((p) => p.card.authorHandle.toLowerCase() === lower)?.card.isFollowingAuthor
    ?? false;
  if (!requireAuthOrQueue({ kind: "follow", handle, currentlyFollowing: inferred, label: `follow @${handle}` })) return;
  if (followInFlight.has(lower)) return;
  followInFlight.add(lower);
  const nextFollowing = !inferred;
  const optimisticBundleHandle = s.profileBundle?.summary.handle.toLowerCase() ?? null;
  const optimisticBundleGen = profileBundleGen;
  patchFollowAcrossStore(handle, nextFollowing, optimisticBundleHandle, optimisticBundleGen);
  try {
    const res = await requestJson(`/api/users/${encodeURIComponent(handle)}/follow`, {
      method: inferred ? "DELETE" : "POST",
      parse: passThrough,
    });
    if (!res.ok) {
      patchFollowAcrossStore(handle, inferred, optimisticBundleHandle, optimisticBundleGen);
      setErrorNotice(res.message);
      return;
    }
    followCommittedAtSeq.set(lower, ++followCommitSeq);
    const cur = getStoreSnapshot();
    const curBundleHandle = cur.profileBundle?.summary.handle.toLowerCase() ?? null;
    const targetStateStale = curBundleHandle === lower
      && cur.profileBundle?.summary.isFollowing !== nextFollowing;
    if (cur.route === "Profile" && curBundleHandle !== null && (curBundleHandle !== optimisticBundleHandle || targetStateStale || profileBundleGen !== optimisticBundleGen)) {
      void loadProfile(cur.profileBundle?.summary.handle);
    }
    setStatusNotice(nextFollowing ? `Following @${handle}.` : `Unfollowed @${handle}.`);
  } finally {
    followInFlight.delete(lower);
  }
}

async function toggleModeration(
  kind: "block" | "mute",
  handle: string,
  currentActive?: boolean,
): Promise<void> {
  const s = getStoreSnapshot();
  if (!s.viewer) return;
  const viewerId = s.viewer.accountId;
  const lower = handle.toLowerCase();
  const isBlock = kind === "block";
  const active = currentActive
    ?? (s.profileBundle?.summary.handle.toLowerCase() === lower
      ? (isBlock ? s.profileBundle.summary.isBlocked : s.profileBundle.summary.isMuted)
      : undefined)
    ?? (isBlock ? s.blockedAccounts : s.mutedAccounts).some((acc) => acc.handle.toLowerCase() === lower);
  const res = await requestJson(`/api/users/${encodeURIComponent(handle)}/${kind}`, {
    method: active ? "DELETE" : "POST",
    parse: passThrough,
  });
  if (getStoreSnapshot().viewer?.accountId !== viewerId) return;
  if (!res.ok) {
    setErrorNotice(res.message);
    return;
  }
  moderationChangeSeq += 1;
  if (!active) {
    authorHideSeq += 1;
    authorHiddenAtSeq.set(lower, authorHideSeq);
    if (isBlock) {
      authorBlockSeq += 1;
      authorBlockedAtSeq.set(lower, authorBlockSeq);
    }
    filterAuthorOutOfFeeds(handle, isBlock);
    dropActorNotifications(handle);
    if (getStoreSnapshot().feedTab === "following") {
      void loadFeed();
    }
  }
  void loadNotifications();
  const cur = getStoreSnapshot();
  if (cur.profileBundle && cur.profileBundle.summary.handle.toLowerCase() === lower) {
    setStoreState({
      profileBundle: {
        ...cur.profileBundle,
        viewerFollowedBy: isBlock && !active ? false : cur.profileBundle.viewerFollowedBy,
        summary: isBlock
          ? {
              ...cur.profileBundle.summary,
              isBlocked: !active,
              isFollowing: active ? cur.profileBundle.summary.isFollowing : false,
              followersCount: !active && cur.profileBundle.summary.isFollowing
                ? Math.max(0, cur.profileBundle.summary.followersCount - 1)
                : cur.profileBundle.summary.followersCount,
              followingCount: !active && cur.profileBundle.viewerFollowedBy
                ? Math.max(0, cur.profileBundle.summary.followingCount - 1)
                : cur.profileBundle.summary.followingCount,
            }
          : { ...cur.profileBundle.summary, isMuted: !active },
      },
    });
  }
  if (active) {
    if (isBlock) {
      authorBlockedAtSeq.delete(lower);
    }
    const afterUpdate = getStoreSnapshot();
    setStoreState(
      isBlock
        ? { blockedAccounts: afterUpdate.blockedAccounts.filter((a) => a.handle.toLowerCase() !== lower) }
        : { mutedAccounts: afterUpdate.mutedAccounts.filter((a) => a.handle.toLowerCase() !== lower) },
    );
    const updated = getStoreSnapshot();
    const stillHidden =
      (updated.profileBundle?.summary.handle.toLowerCase() === lower
        && (updated.profileBundle.summary.isBlocked || updated.profileBundle.summary.isMuted))
      || updated.blockedAccounts.some((a) => a.handle.toLowerCase() === lower)
      || updated.mutedAccounts.some((a) => a.handle.toLowerCase() === lower);
    if (!stillHidden) {
      authorHiddenAtSeq.delete(lower);
    }
  } else if (cur.route === "Settings") {
    void loadModerationLists();
  }
  const verb = isBlock ? (active ? "Unblocked" : "Blocked") : (active ? "Unmuted" : "Muted");
  setStatusNotice(`${verb} @${handle}.`);
  if (active) {
    await loadFeed();
    const latest = getStoreSnapshot();
    const viewingProfile = latest.route === "Profile"
      && (latest.profileHandle?.toLowerCase() === lower
        || latest.profileBundle?.summary.handle.toLowerCase() === lower);
    if (viewingProfile) {
      await loadProfile(handle);
      if (getStoreSnapshot().profileBundle?.summary.handle.toLowerCase() === lower) {
        await loadProfileReplies(handle);
        if (isBlock && isProfileHandleCurrent(handle)) {
          await loadProfileTrades(handle);
        }
      }
    }
  }
}

export function toggleBlock(handle: string, currentBlocked?: boolean): Promise<void> {
  return toggleModeration("block", handle, currentBlocked);
}

export function toggleMute(handle: string, currentMuted?: boolean): Promise<void> {
  return toggleModeration("mute", handle, currentMuted);
}

export async function submitReport(targetKind: "account" | "post", targetId: string, reason: string): Promise<boolean> {
  if (!getStoreSnapshot().viewer) {
    setErrorNotice("You must be signed in to submit a report.");
    return false;
  }
  const res = await requestJson("/api/reports", {
    method: "POST",
    body: { targetKind, targetId, reason },
    parse: passThrough,
  });
  if (!res.ok) {
    setErrorNotice(res.message);
    return false;
  }
  setStatusNotice("Report submitted.");
  return true;
}
