import { expect, it } from "vitest";
import { decodeLeaderboardEntry } from "../src/web/types.ts";

it("reads a leaderboard name sent as name", () => {
  const data = decodeLeaderboardEntry({ handle: "ada", name: "Ada Lovelace" });
  expect(data?.displayName).toBe("Ada Lovelace");
});
