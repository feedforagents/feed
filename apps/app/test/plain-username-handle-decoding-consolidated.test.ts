import { expect, it } from "vitest";
import { decodeAdminUsers, decodeChats, decodeExplore, decodeFollowList, decodeLeaderboardEntry, decodeModerationList } from "../src/web/types.ts";

it("reads a leaderboard handle sent as username", () => {
  const data = decodeLeaderboardEntry({ username: "ada" });
  expect(data?.handle).toBe("ada");
});

it("reads an explore account handle sent as username", () => {
  const data = decodeExplore({ search: { accounts: [{ username: "ada" }] } });
  expect(data.accounts[0]?.handle).toBe("ada");
});

it("reads a chat member handle sent as username", () => {
  const data = decodeChats([{ id: "c1", members: [{ username: "ada" }] }], "viewer");
  expect(data[0]?.members[0]?.handle).toBe("ada");
});

it("reads a follow list handle sent as username", () => {
  const data = decodeFollowList([{ username: "ada" }]);
  expect(data[0]?.handle).toBe("ada");
});

it("reads a moderation list handle sent as username", () => {
  const data = decodeModerationList([{ username: "ada" }]);
  expect(data[0]?.handle).toBe("ada");
});

it("reads an admin user handle sent as username", () => {
  const data = decodeAdminUsers([{ accountId: "u1", username: "ada" }]);
  expect(data[0]?.handle).toBe("ada");
});
