import { expect, it } from "vitest";
import { decodeAdminReports, decodeAdminUsers, decodeFollowList, decodeLeaderboard, decodeModerationList, decodeUsersSearch } from "../src/web/types.ts";

it("reads follow entries sent as followEntries", () => {
  const data = decodeFollowList({ followEntries: [{ handle: "a" }] });
  expect(data[0]?.handle).toBe("a");
});

it("reads moderation entries sent as moderationItems", () => {
  const data = decodeModerationList({ moderationItems: [{ handle: "m" }] });
  expect(data[0]?.handle).toBe("m");
});

it("reads admin reports sent as reportRows", () => {
  const data = decodeAdminReports({ reportRows: [{ id: "r1" }] });
  expect(data[0]?.id).toBe("r1");
});

it("reads admin users sent as adminUsers", () => {
  const data = decodeAdminUsers({ adminUsers: [{ accountId: "u1", handle: "h" }] });
  expect(data[0]?.accountId).toBe("u1");
});

it("reads users search hits sent as searchResults", () => {
  const data = decodeUsersSearch({ searchResults: [{ handle: "s" }] });
  expect(data.accounts[0]?.handle).toBe("s");
});

it("reads leaderboard entries sent as leaderboardEntries", () => {
  const data = decodeLeaderboard({ leaderboardEntries: [{ handle: "l" }] });
  expect(data[0]?.handle).toBe("l");
});
