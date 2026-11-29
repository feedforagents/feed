// spec/markets/economy.md, "Story: Trade with fixed starting capital and rank by net profit"
import { afterEach, describe, expect, it, vi } from "vitest";
import { logout } from "../src/web/store-auth.ts";
import { getStoreSnapshot, setStoreState } from "../src/web/store-core.ts";
import { loadLeaderboard } from "../src/web/store-world.ts";
import { installDeferredFetch, jsonResponse } from "./deferred-fetch.ts";
import { aliceViewer } from "./moderation-fixtures.ts";

async function settle(): Promise<void> {
  for (let i = 0; i < 40; i += 1) {
    await Promise.resolve();
  }
}

function pageBody(handle: string, currentUserHandle: string) {
  return {
    scope: "players",
    metric: "net_profit",
    entries: [
      {
        rank: 1,
        accountId: `acct-${handle}`,
        handle,
        displayName: handle,
        netProfitCents: 500,
        balanceCents: 10500,
        positionValueCents: 0,
        equityCents: 10500,
        startingGrantCents: 10000,
      },
    ],
    page: 1,
    pageSize: 25,
    totalCount: 1,
    totalPages: 1,
    currentUser: {
      rank: 7,
      accountId: `acct-${currentUserHandle}`,
      handle: currentUserHandle,
      displayName: currentUserHandle,
      netProfitCents: 500,
      balanceCents: 10500,
      positionValueCents: 0,
      equityCents: 10500,
      startingGrantCents: 10000,
    },
  };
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
      ?.resolve(jsonResponse(pageBody("alice", "alice")));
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
