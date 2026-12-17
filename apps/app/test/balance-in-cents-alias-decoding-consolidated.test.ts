import { expect, it } from "vitest";
import { decodeAdminUsers, decodeEconomy, decodeLeaderboardEntry, decodeViewer } from "../src/web/types.ts";

it("reads a viewer balance sent as balanceInCents", () => {
  const data = decodeViewer({ accountId: "a1", handle: "hana", balanceInCents: 12345 });
  expect(data?.balanceCents).toBe(12345);
});

it("reads a leaderboard balance sent as balance_in_cents", () => {
  const data = decodeLeaderboardEntry({ accountId: "a1", handle: "hana", balance_in_cents: 12345 });
  expect(data?.balanceCents).toBe(12345);
});

it("reads an economy balance sent as balanceInCents", () => {
  const data = decodeEconomy({ economy: { accountId: "a1", balanceInCents: 12345 } });
  expect(data.economy?.balanceCents).toBe(12345);
});

it("reads an admin user balance sent as balance_in_cents", () => {
  const data = decodeAdminUsers([{ accountId: "a1", handle: "hana", balance_in_cents: 12345 }]);
  expect(data[0]?.balanceCents).toBe(12345);
});
