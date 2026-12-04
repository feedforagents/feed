// spec/markets/economy.md, "Story: Trade with fixed starting capital and rank by net profit"
import { afterEach, describe, expect, it, vi } from "vitest";
import { hydrateAuth } from "../src/web/store-auth.ts";
import { getStoreSnapshot, setStoreState } from "../src/web/store-core.ts";
import { jumpToMyLeaderboardRank, loadLeaderboard } from "../src/web/store-world.ts";
import { installDeferredFetch, installDeferredFetchQueue, jsonResponse, type Deferred } from "./deferred-fetch.ts";
import { aliceViewer } from "./moderation-fixtures.ts";

const ME_KEY = "GET /api/leaderboard/me?metric=net_profit&pageSize=25";
const PAGE1_KEY = "GET /api/leaderboard?scope=players&metric=net_profit&page=1&pageSize=25";
const PAGE2_KEY = "GET /api/leaderboard?scope=players&metric=net_profit&page=2&pageSize=25";
const PAGE3_KEY = "GET /api/leaderboard?scope=players&metric=net_profit&page=3&pageSize=25";
const WEEK_KEY = "GET /api/leaderboard?scope=players&metric=net_profit&page=1&pageSize=25&filter=traders&timeframe=7D";

function entry(handle: string, rank: number) {
  return {
    rank,
    accountId: `acct-${handle}`,
    handle,
    displayName: handle,
    netProfitCents: 500,
    balanceCents: 10500,
    positionValueCents: 0,
    equityCents: 10500,
    startingGrantCents: 10000,
  };
}

function pageBody(handle: string, page: number, currentUserHandle?: string) {
  return {
    scope: "players",
    metric: "net_profit",
    entries: [entry(handle, 1)],
    page,
    pageSize: 25,
    totalCount: 60,
    totalPages: 3,
    currentUser: currentUserHandle ? entry(currentUserHandle, 60) : null,
  };
}

function positionBody(handle: string, page: number) {
  return { position: { rank: 60, page, totalCount: 60, totalPages: 3, entry: entry(handle, 60) } };
}

async function settle(): Promise<void> {
  for (let i = 0; i < 40; i += 1) {
    await Promise.resolve();
  }
}

function seedLeaderboard(): void {
  setStoreState({
    viewer: aliceViewer,
    route: "Leaderboard",
    leaderboard: [],
    leaderboardAudience: "traders",
    leaderboardTimeframe: "ALL",
    leaderboardScope: "players",
    leaderboardMetric: "net_profit",
    leaderboardPage: 1,
    leaderboardTotalPages: 3,
    leaderboardTotalCount: 60,
    leaderboardCurrentUser: null,
    leaderboardLoading: false,
    errorMessage: null,
  });
}

async function waitForKey(pending: Map<string, Deferred>, key: string): Promise<void> {
  for (let i = 0; i < 200 && !pending.has(key); i += 1) {
    await Promise.resolve();
  }
}

function resolveRest(pending: Map<string, Deferred>): void {
  for (const deferred of pending.values()) deferred.resolve(jsonResponse({ items: [], nextCursor: null }));
  pending.clear();
}

function switchToErin(pending: Map<string, Deferred>): Promise<void> {
  const switching = hydrateAuth();
  const erinViewer = { ...aliceViewer, accountId: "erin", handle: "erin", displayName: "Erin Fox" };
  pending.get("GET /api/auth/me")?.resolve(jsonResponse({ authenticated: true, viewer: erinViewer, acceptedCountries: ["+1"], publicAppUrl: "https://feed.fun" }));
  return switching;
}

async function landJump(pending: Map<string, Deferred>, jump: Promise<void>, pageKey: string, page: number): Promise<void> {
  pending.get(ME_KEY)?.resolve(jsonResponse(positionBody("alice", page)));
  await settle();
  pending.get(pageKey)?.resolve(jsonResponse(pageBody("carol", page, "alice")));
  await jump;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("leaderboard jump arrival", () => {
  it('a jump in flight at an account switch does not show the previous account rank or page (spec/markets/economy.md, "Story: Trade with fixed starting capital and rank by net profit")', async () => {
    seedLeaderboard();
    const pending = installDeferredFetch();
    const jump = jumpToMyLeaderboardRank();
    await settle();
    const switching = switchToErin(pending);
    await waitForKey(pending, PAGE1_KEY);
    pending.get(PAGE1_KEY)?.resolve(jsonResponse(pageBody("bob", 1, "erin")));
    pending.delete(PAGE1_KEY);
    const me = pending.get(ME_KEY);
    pending.delete(ME_KEY);
    resolveRest(pending);
    await switching;
    expect(getStoreSnapshot().viewer?.accountId).toBe("erin");
    me?.resolve(jsonResponse(positionBody("alice", 3)));
    await settle();
    pending.get(PAGE3_KEY)?.resolve(jsonResponse(pageBody("carol", 3, "alice")));
    await jump;
    const s = getStoreSnapshot();
    expect(s.leaderboardCurrentUser?.handle).toBe("erin");
    expect(s.leaderboardPage).toBe(1);
    expect(s.leaderboard.map((row) => row.handle)).toEqual(["bob"]);
  });

  it('a jump in flight when the timeframe changes does not yank the controls back (spec/markets/economy.md, "Story: Trade with fixed starting capital and rank by net profit")', async () => {
    seedLeaderboard();
    const pending = installDeferredFetch();
    const jump = jumpToMyLeaderboardRank();
    await settle();
    const switching = loadLeaderboard({ timeframe: "7D", page: 1 });
    pending.get(WEEK_KEY)?.resolve(jsonResponse(pageBody("bob", 1)));
    await switching;
    expect(getStoreSnapshot().leaderboardTimeframe).toBe("7D");
    await landJump(pending, jump, PAGE3_KEY, 3);
    const s = getStoreSnapshot();
    expect(s.leaderboardTimeframe).toBe("7D");
    expect(s.leaderboardPage).toBe(1);
    expect(s.leaderboard.map((row) => row.handle)).toEqual(["bob"]);
    expect(s.leaderboardCurrentUser).toBeNull();
  });

  it('a background refresh with the same controls does not cancel a jump in flight (spec/markets/economy.md, "Story: Trade with fixed starting capital and rank by net profit")', async () => {
    seedLeaderboard();
    const pending = installDeferredFetch();
    const jump = jumpToMyLeaderboardRank();
    await settle();
    const refresh = loadLeaderboard();
    pending.get(PAGE1_KEY)?.resolve(jsonResponse(pageBody("bob", 1, "alice")));
    await refresh;
    await landJump(pending, jump, PAGE3_KEY, 3);
    const s = getStoreSnapshot();
    expect(s.leaderboardPage).toBe(3);
    expect(s.leaderboard.map((row) => row.handle)).toEqual(["carol"]);
    expect(s.leaderboardCurrentUser?.handle).toBe("alice");
  });

  it('the earlier of two overlapping jumps does not override the later jump (spec/markets/economy.md, "Story: Trade with fixed starting capital and rank by net profit")', async () => {
    seedLeaderboard();
    const queue = installDeferredFetchQueue();
    const firstJump = jumpToMyLeaderboardRank();
    const secondJump = jumpToMyLeaderboardRank();
    await settle();
    queue.resolveOldest(ME_KEY, jsonResponse(positionBody("alice", 3)));
    await settle();
    queue.resolveOldest(ME_KEY, jsonResponse(positionBody("alice", 2)));
    await settle();
    queue.resolveOldest(PAGE3_KEY, jsonResponse(pageBody("dave", 3, "alice")));
    queue.resolveOldest(PAGE2_KEY, jsonResponse(pageBody("carol", 2, "alice")));
    await Promise.all([firstJump, secondJump]);
    const s = getStoreSnapshot();
    expect(s.leaderboardPage).toBe(2);
    expect(s.leaderboard.map((row) => row.handle)).toEqual(["carol"]);
    expect(s.leaderboardCurrentUser?.handle).toBe("alice");
  });

  it('a jump still lands on the viewer page when nothing intervenes (spec/markets/economy.md, "Story: Trade with fixed starting capital and rank by net profit")', async () => {
    seedLeaderboard();
    const pending = installDeferredFetch();
    const jump = jumpToMyLeaderboardRank();
    await settle();
    await landJump(pending, jump, PAGE2_KEY, 2);
    const s = getStoreSnapshot();
    expect(s.leaderboardPage).toBe(2);
    expect(s.leaderboardCurrentUser?.handle).toBe("alice");
    expect(s.leaderboard.map((row) => row.handle)).toEqual(["carol"]);
  });
});
