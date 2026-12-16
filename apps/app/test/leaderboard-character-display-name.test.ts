import { expect, it } from "vitest";
import { decodeLeaderboardEntry } from "../src/web/types.ts";

it("a leaderboard character does not carry a display name", () => {
  const data = decodeLeaderboardEntry({ accountId: "u1", handle: "a", isNpc: true, displayName: "Bot Name" });
  expect(data?.displayName).toBe("a");
});
