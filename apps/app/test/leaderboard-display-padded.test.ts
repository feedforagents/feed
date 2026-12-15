import { expect, it } from "vitest";
import { decodeLeaderboardEntry } from "../src/web/types.ts";

it("read a padded leaderboard display name and avatar as the values they name", () => {
  const e = decodeLeaderboardEntry({ accountId: "u1", handle: "ada", displayName: " Ada ", avatarUrl: " https://example.com/a.png " });
  expect(e?.displayName).toBe("Ada");
  expect(e?.avatarUrl).toBe("https://example.com/a.png");
});
