import { expect, it } from "vitest";
import { decodeLeaderboard } from "../src/web/types.ts";

it("a leaderboard entry sent twice reads once", () => {
  expect(decodeLeaderboard([{ accountId: "a1", handle: "a", rank: 1 }, { accountId: "a1", handle: "a", rank: 2 }])).toHaveLength(1);
});
