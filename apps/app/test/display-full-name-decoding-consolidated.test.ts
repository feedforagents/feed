import { expect, it } from "vitest";
import { decodeAdminUsers, decodeChats, decodeLeaderboardEntry, decodeUsersSearch, decodeViewer } from "../src/web/types.ts";

it("reads a viewer display name sent as fullName", () => {
  const data = decodeViewer({ accountId: "u1", handle: "ada", fullName: "Ada Lovelace" });
  expect(data?.displayName).toBe("Ada Lovelace");
});

it("reads a leaderboard display name sent as full_name", () => {
  const data = decodeLeaderboardEntry({ accountId: "u1", handle: "ada", full_name: "Ada Lovelace" });
  expect(data?.displayName).toBe("Ada Lovelace");
});

it("reads a chat member display name sent as fullName", () => {
  const data = decodeChats([{ id: "c1", members: [{ memberId: "u1", handle: "ada", fullName: "Ada Lovelace" }] }], "u2");
  expect(data[0]?.members[0]?.displayName).toBe("Ada Lovelace");
});

it("reads an admin user display name sent as full_name", () => {
  const data = decodeAdminUsers([{ accountId: "u1", handle: "ada", full_name: "Ada Lovelace" }]);
  expect(data[0]?.displayName).toBe("Ada Lovelace");
});

it("reads a users-search account display name sent as fullName", () => {
  const data = decodeUsersSearch([{ id: "u1", handle: "ada", fullName: "Ada Lovelace" }]);
  expect(data.accounts[0]?.displayName).toBe("Ada Lovelace");
});

it("reads a users-search actor name sent as full_name", () => {
  const data = decodeUsersSearch([{ id: "u1", handle: "ada", kind: "npc", full_name: "Ada Lovelace" }]);
  expect(data.actors[0]?.name).toBe("Ada Lovelace");
});
