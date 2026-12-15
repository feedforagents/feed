import { expect, it } from "vitest";
import { decodeLeaderboardPage } from "../src/web/types.ts";

it("read a padded leaderboard scope and metric as the values they name", () => {
  const page = decodeLeaderboardPage({ scope: " characters ", metric: " volume ", entries: [] });
  expect(page.scope).toBe("characters");
  expect(page.metric).toBe("volume");
});
