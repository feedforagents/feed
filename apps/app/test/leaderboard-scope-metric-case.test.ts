import { expect, it } from "vitest";
import { decodeLeaderboardPage } from "../src/web/types.ts";

it("read a leaderboard scope and metric case-insensitively", () => {
  const page = decodeLeaderboardPage({ scope: "Characters", metric: "RETURN_PCT", entries: [] });
  expect(page.scope).toBe("characters");
  expect(page.metric).toBe("return_pct");
  const page2 = decodeLeaderboardPage({ scope: " PLAYERS ", metric: "WinRate", entries: [] });
  expect(page2.scope).toBe("players");
  expect(page2.metric).toBe("win_rate");
});
