import { expect, it } from "vitest";
import { decodeAdminUsers } from "../src/web/types.ts";

it("read admin user created and verified times sent as ISO timestamps", () => {
  const users = decodeAdminUsers([{
    accountId: "a1", handle: "farhan",
    createdAt: "2023-11-14T22:13:20.000Z",
    phoneVerifiedAt: "2023-11-14T22:13:20.000Z",
    emailVerifiedAt: "2023-11-14T22:13:20.000Z",
  }]);
  expect(users[0]?.createdAtLabel).toMatch(/^2023-11-1[45]$/u);
  expect(users[0]?.phoneVerifiedAt).toBe(1_700_000_000_000);
  expect(users[0]?.emailVerifiedAt).toBe(1_700_000_000_000);
});
