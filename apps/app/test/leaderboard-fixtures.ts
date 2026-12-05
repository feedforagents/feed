// spec/markets/economy.md, "Story: Trade with fixed starting capital and rank by net profit"
export function leaderboardEntry(handle: string, rank = 1) {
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

export function leaderboardPageBody(args: {
  handle: string;
  page: number;
  totalCount: number;
  totalPages: number;
  currentUserHandle?: string;
}) {
  return {
    scope: "players",
    metric: "net_profit",
    entries: [leaderboardEntry(args.handle)],
    page: args.page,
    pageSize: 25,
    totalCount: args.totalCount,
    totalPages: args.totalPages,
    currentUser: args.currentUserHandle ? leaderboardEntry(args.currentUserHandle, 7) : null,
  };
}
