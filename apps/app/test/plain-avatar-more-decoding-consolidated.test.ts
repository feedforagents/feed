import { expect, it } from "vitest";
import { decodeChats, decodeExplore, decodeLeaderboardEntry, decodeUsersSearch } from "../src/web/types.ts";

it("reads a leaderboard avatar sent as avatar", () => {
  const data = decodeLeaderboardEntry({ accountId: "u1", handle: "ada", avatar: "https://example.com/a.png" });
  expect(data?.avatarUrl).toBe("https://example.com/a.png");
});

it("reads an explore account avatar sent as avatar", () => {
  const data = decodeExplore({ search: { accounts: [{ handle: "ada", avatar: "https://example.com/a.png" }] } });
  expect(data.accounts[0]?.avatarUrl).toBe("https://example.com/a.png");
});

it("reads an explore actor avatar sent as avatar", () => {
  const data = decodeExplore({ search: { actors: [{ username: "bot", avatar: "https://example.com/a.png" }] } });
  expect(data.actors[0]?.avatarUrl).toBe("https://example.com/a.png");
});

it("reads a chat member avatar sent as avatar", () => {
  const data = decodeChats([{ id: "c1", members: [{ memberId: "u2", handle: "ada", avatar: "https://example.com/a.png" }] }], "u1");
  expect(data[0]?.members[0]?.avatarUrl).toBe("https://example.com/a.png");
});

it("reads a users search account avatar sent as avatar", () => {
  const data = decodeUsersSearch([{ handle: "ada", avatar: "https://example.com/a.png" }]);
  expect(data.accounts[0]?.avatarUrl).toBe("https://example.com/a.png");
});

it("reads a users search actor avatar sent as avatar", () => {
  const data = decodeUsersSearch([{ handle: "bot", kind: "npc", avatar: "https://example.com/a.png" }]);
  expect(data.actors[0]?.avatarUrl).toBe("https://example.com/a.png");
});
