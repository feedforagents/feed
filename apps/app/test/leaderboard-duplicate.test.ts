import { expect, it } from "vitest";
import { decodeLeaderboard } from "../src/web/types.ts";

it("a trader sent twice reads once on the leaderboard", () => {
  const entries = decodeLeaderboard([
    { accountId: "a1", handle: "one", rank: 1 },
    { accountId: "a1", handle: "one", rank: 2 },
    { accountId: "a2", handle: "two", rank: 3 },
  ]);
  expect(entries.map((e) => e.accountId)).toEqual(["a1", "a2"]);
  expect(entries[0]?.rank).toBe(1);
});
