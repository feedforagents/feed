// spec/markets/economy.md, "Story: Trade with fixed starting capital and rank by net profit"
import { expect, it } from "vitest";
import { decodeLeaderboardPage } from "../src/web/types.ts";

it("reads leaderboard page scope and metric with trailing punctuation as the bare values", () => {
  const page = decodeLeaderboardPage({ scope: "characters!", metric: "volume!", entries: [] });
  expect(page.scope).toBe("characters");
  expect(page.metric).toBe("volume");
  const fallback = decodeLeaderboardPage({ scope: "characters2", metric: "volume2", entries: [] });
  expect(fallback.scope).toBe("players");
  expect(fallback.metric).toBe("net_profit");
});

it("reads leaderboard page scope and metric with trailing punctuation as the bare values (trailing underscore)", () => {
  const page = decodeLeaderboardPage({ scope: "characters_", metric: "volume_", entries: [] });
  expect(page.scope).toBe("characters");
  expect(page.metric).toBe("volume");
  const fallback = decodeLeaderboardPage({ scope: "characters2", metric: "volume2", entries: [] });
  expect(fallback.scope).toBe("players");
  expect(fallback.metric).toBe("net_profit");
});
