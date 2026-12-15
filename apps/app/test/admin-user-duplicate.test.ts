import { expect, it } from "vitest";
import { decodeAdminUsers } from "../src/web/types.ts";

it("an admin user sent twice reads once", () => {
  expect(decodeAdminUsers({ users: [{ accountId: "a1", handle: "a" }, { accountId: "a1", handle: "a" }] })).toHaveLength(1);
});
