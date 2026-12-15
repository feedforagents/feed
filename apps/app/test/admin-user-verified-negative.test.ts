import { expect, it } from "vitest";
import { decodeAdminUsers } from "../src/web/types.ts";

it("an admin user verification time below zero reads as not verified", () => {
  const users = decodeAdminUsers([{ accountId: "a1", handle: "a", phoneVerifiedAt: -1, emailVerifiedAt: -2 }]);
  expect(users[0]?.phoneVerifiedAt).toBeNull();
  expect(users[0]?.emailVerifiedAt).toBeNull();
});
