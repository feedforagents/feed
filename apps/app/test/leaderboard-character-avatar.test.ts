import { expect, it } from "vitest";
import { decodeLeaderboardEntry } from "../src/web/types.ts";

it("a leaderboard character does not carry an avatar", () => {
  const data = decodeLeaderboardEntry({ accountId: "u1", handle: "a", isNpc: true, avatarUrl: "https://example.com/a.png" });
  expect(data?.avatarUrl).toBeUndefined();
});
