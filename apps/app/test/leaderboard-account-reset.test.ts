// spec/markets/economy.md, "Story: Trade with fixed starting capital and rank by net profit"
import { afterEach, describe, expect, it, vi } from "vitest";
import { logout } from "../src/web/store-auth.ts";
import { getStoreSnapshot, setStoreState } from "../src/web/store-core.ts";
import { loadLeaderboard } from "../src/web/store-world.ts";
import { installDeferredFetch, jsonResponse } from "./deferred-fetch.ts";
import { leaderboardPageBody } from "./leaderboard-fixtures.ts";
import { aliceViewer } from "./moderation-fixtures.ts";

async function settle(): Promise<void> {
  for (let i = 0; i < 40; i += 1) {
    await Promise.resolve();
  }
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("leaderboard load in flight when the account session ends", () => {
  it('a leaderboard load in flight at sign-out does not show the signed-out account rank to the next account (spec/markets/economy.md, "Story: Trade with fixed starting capital and rank by net profit")', async () => {
    const pending = installDeferredFetch();
    setStoreState({
      viewer: aliceViewer,
      route: "Leaderboard",
      leaderboard: [],
      leaderboardCurrentUser: null,
      leaderboardLoading: false,
    });
    const load = loadLeaderboard();
    await settle();
    const signingOut = logout();
    pending.get("POST /api/auth/logout")?.resolve(jsonResponse({}));
    await settle();
    pending
      .get("GET /api/leaderboard?scope=players&metric=net_profit&page=1&pageSize=25")
      ?.resolve(jsonResponse(leaderboardPageBody({ handle: "alice", page: 1, totalCount: 1, totalPages: 1, currentUserHandle: "alice" })));
    pending.delete("GET /api/leaderboard?scope=players&metric=net_profit&page=1&pageSize=25");
    for (const deferred of pending.values()) deferred.resolve(jsonResponse({ items: [], nextCursor: null }));
    pending.clear();
    await Promise.all([load, signingOut]);
    const s = getStoreSnapshot();
    expect({ currentUser: s.leaderboardCurrentUser, loading: s.leaderboardLoading }).toEqual({
      currentUser: null,
      loading: false,
    });
  });
});
