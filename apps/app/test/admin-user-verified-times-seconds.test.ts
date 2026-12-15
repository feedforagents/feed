import { expect, it } from "vitest";
import { decodeAdminUsers } from "../src/web/types.ts";

it("read admin user verified times in seconds as milliseconds", () => {
  const users = decodeAdminUsers([{ accountId: "a1", handle: "farhan", phoneVerifiedAt: 1_700_000_000, emailVerifiedAt: 1_700_000_000 }]);
  expect(users[0]?.phoneVerifiedAt).toBe(1_700_000_000_000);
  expect(users[0]?.emailVerifiedAt).toBe(1_700_000_000_000);
});
