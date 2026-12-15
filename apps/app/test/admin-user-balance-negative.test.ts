import { expect, it } from "vitest";
import { decodeAdminUsers } from "../src/web/types.ts";

it("an admin user balance below zero reads as zero", () => {
  expect(decodeAdminUsers([{ accountId: "a1", handle: "a", balanceCents: -100 }])[0]?.balanceCents).toBe(0);
});
