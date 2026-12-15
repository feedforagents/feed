import { expect, it } from "vitest";
import { decodeAdminUsers } from "../src/web/types.ts";

it("an account sent twice reads once in the admin user list", () => {
  const rows = decodeAdminUsers([
    { accountId: "u1", handle: "ada", balanceCents: 500 },
    { accountId: "u1", handle: "ada", balanceCents: 900 },
    { accountId: "u2", handle: "bob", balanceCents: 300 },
  ]);
  expect(rows.map((r) => r.accountId)).toEqual(["u1", "u2"]);
  expect(rows[0]?.balanceCents).toBe(500);
});
