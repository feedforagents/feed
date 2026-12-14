// spec/markets/economy.md, "Story: Trade with fixed starting capital and rank by net profit"
import { expect, it } from "vitest";
import { decodeLeaderboardEntry } from "../src/web/types.ts";

it("reads a leaderboard entry handle and name with trailing punctuation as the bare values", () => {
  const entry = (handle: string, displayName: string) => decodeLeaderboardEntry({ accountId: "user-1", handle, displayName });
  for (const suffix of ["!", "."]) {
    expect(entry(`bob${suffix}`, `Bob Trader${suffix}`)?.handle).toBe("bob");
    expect(entry(`bob${suffix}`, `Bob Trader${suffix}`)?.displayName).toBe("Bob Trader");
  }
  expect(entry("@bob", "Bob (CEO)")?.handle).toBe("bob");
  expect(entry("@bob", "Bob (CEO)")?.displayName).toBe("Bob (CEO)");
  expect(entry(" bob! ", " café! ")?.displayName).toBe("café");
  expect(entry("bob_", "cafe\u0301!")?.handle).toBe("bob_");
  expect(entry("bob2", "Bob2")?.displayName).toBe("Bob2");
  expect(entry("bob", "!!!")?.displayName).toBe("bob");
  expect(decodeLeaderboardEntry({ handle: "!!!" })).toBeNull();
});
