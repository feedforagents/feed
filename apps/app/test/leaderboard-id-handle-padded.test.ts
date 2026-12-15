import { expect, it } from "vitest";
import { decodeLeaderboardEntry } from "../src/web/types.ts";

it("read a padded leaderboard account id and handle as the bare values", () => {
  const entry = decodeLeaderboardEntry({ accountId: " acct1 ", handle: " farhan " });
  expect(entry?.accountId).toBe("acct1");
  expect(entry?.handle).toBe("farhan");
});
