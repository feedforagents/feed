// spec/app/navigation.md, "Story: Browse public world content without a login wall"
import { afterEach, describe, expect, it, vi } from "vitest";
import { logout } from "../src/web/store-auth.ts";
import { getStoreSnapshot, setStoreState } from "../src/web/store-core.ts";
import { jumpToMyLeaderboardRank } from "../src/web/store-world.ts";
import { installDeferredFetch, jsonResponse } from "./deferred-fetch.ts";
import { aliceViewer } from "./moderation-fixtures.ts";

async function settle(): Promise<void> {
  for (let i = 0; i < 30; i += 1) {
    await Promise.resolve();
  }
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("jump to my leaderboard rank in flight when the account session ends", () => {
  it('a rank lookup that lands after sign-out does not write the signed-out account position or page (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async () => {
    const pending = installDeferredFetch();
    setStoreState({
      viewer: aliceViewer,
      route: "Leaderboard",
      leaderboard: [],
      leaderboardCurrentUser: null,
      leaderboardPage: 1,
      leaderboardAudience: "traders",
      leaderboardTimeframe: "ALL",
      leaderboardMetric: "net_profit",
      errorMessage: null,
    });
    const jumping = jumpToMyLeaderboardRank();
    await settle();
    const signingOut = logout();
    pending.get("POST /api/auth/logout")?.resolve(jsonResponse({}));
    await settle();
    expect(getStoreSnapshot().viewer).toBeNull();
    pending.get("GET /api/leaderboard/me?metric=net_profit&pageSize=25")?.resolve(jsonResponse({
      rank: 7,
      page: 3,
      totalCount: 60,
      totalPages: 3,
      entry: {
        rank: 7,
        accountId: "alice",
        handle: "alice",
        displayName: "Alice Player",
        netProfitCents: 1234,
        balanceCents: 11234,
        positionValueCents: 0,
        equityCents: 11234,
        startingGrantCents: 10000,
      },
    }));
    await settle();
    expect(getStoreSnapshot().leaderboardCurrentUser).toBeNull();
    for (const deferred of pending.values()) {
      deferred.resolve(jsonResponse({ entries: [], page: 3, pageSize: 25, totalCount: 60, totalPages: 3, currentUser: null }));
    }
    await Promise.all([jumping, signingOut]);
    const s = getStoreSnapshot();
    expect(s.viewer).toBeNull();
    expect(s.leaderboardCurrentUser).toBeNull();
    expect(s.leaderboardPage).toBe(1);
  });

  it('a rank lookup that fails after sign-out does not surface its error to the signed-out visitor (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async () => {
    const pending = installDeferredFetch();
    setStoreState({
      viewer: aliceViewer,
      route: "Leaderboard",
      leaderboardCurrentUser: null,
      leaderboardAudience: "traders",
      leaderboardTimeframe: "ALL",
      leaderboardMetric: "net_profit",
      errorMessage: null,
    });
    const jumping = jumpToMyLeaderboardRank();
    await settle();
    const signingOut = logout();
    pending.get("POST /api/auth/logout")?.resolve(jsonResponse({}));
    await settle();
    pending.get("GET /api/leaderboard/me?metric=net_profit&pageSize=25")?.resolve(
      jsonResponse({ message: "Rank lookup unavailable" }, 500),
    );
    await settle();
    for (const deferred of pending.values()) {
      deferred.resolve(jsonResponse({ items: [], nextCursor: null }));
    }
    await Promise.all([jumping, signingOut]);
    expect(getStoreSnapshot().viewer).toBeNull();
    expect(getStoreSnapshot().errorMessage).toBeNull();
  });
});
