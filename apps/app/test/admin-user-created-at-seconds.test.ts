import { expect, it } from "vitest";
import { decodeAdminUsers } from "../src/web/types.ts";

it("read an admin user created-at in seconds as milliseconds", () => {
  const users = decodeAdminUsers([{ accountId: "a1", handle: "farhan", createdAt: 1_700_000_000 }]);
  expect(users[0]?.createdAtLabel).toMatch(/^2023-11-1[45]$/u);
});
