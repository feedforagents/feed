import { expect, it } from "vitest";
import { decodeEconomy, decodeLeaderboardEntry } from "../src/web/types.ts";

it("reads a leaderboard position value sent as positionValueInCents", () => {
  const data = decodeLeaderboardEntry({ accountId: "a1", handle: "hana", positionValueInCents: 12345 });
  expect(data?.positionValueCents).toBe(12345);
});

it("reads an economy position value sent as position_value_in_cents", () => {
  const data = decodeEconomy({ economy: { accountId: "a1", position_value_in_cents: 12345 } });
  expect(data.economy?.positionValueCents).toBe(12345);
});
