import { expect, it } from "vitest";
import { decodeAdminUsers, decodeExplore, decodeLeaderboardEntry, decodeUsersSearch } from "../src/web/types.ts";

it("reads a leaderboard avatar sent as profileImageUrl", () => {
  const data = decodeLeaderboardEntry({ accountId: "u1", handle: "ada", profileImageUrl: "https://example.com/a.png" });
  expect(data?.avatarUrl).toBe("https://example.com/a.png");
});

it("reads an explore actor avatar sent as profileImage", () => {
  const data = decodeExplore({ search: { actors: [{ username: "bot", profileImage: "https://example.com/a.png" }] } });
  expect(data.actors[0]?.avatarUrl).toBe("https://example.com/a.png");
});

it("reads an explore organization avatar sent as profileImageUrl", () => {
  const data = decodeExplore({ search: { organizations: [{ id: "o1", profileImageUrl: "https://example.com/a.png" }] } });
  expect(data.organizations[0]?.avatarUrl).toBe("https://example.com/a.png");
});

it("reads an admin user avatar sent as profileImageUrl", () => {
  const data = decodeAdminUsers([{ accountId: "u1", handle: "ada", profileImageUrl: "https://example.com/a.png" }]);
  expect(data[0]?.avatarUrl).toBe("https://example.com/a.png");
});

it("reads a users search actor avatar sent as profileImageUrl", () => {
  const data = decodeUsersSearch([{ handle: "bot", kind: "npc", profileImageUrl: "https://example.com/a.png" }]);
  expect(data.actors[0]?.avatarUrl).toBe("https://example.com/a.png");
});

it("reads a users search account avatar sent as profileImageUrl", () => {
  const data = decodeUsersSearch([{ handle: "ada", profileImageUrl: "https://example.com/a.png" }]);
  expect(data.accounts[0]?.avatarUrl).toBe("https://example.com/a.png");
});
