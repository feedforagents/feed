import { expect, it } from "vitest";
import { decodeAdminUsers } from "../src/web/types.ts";

it("an admin user row in social mode does not carry a created label", () => {
  const data = decodeAdminUsers({ users: [{ accountId: "u1", handle: "a", uiMode: "social", createdAt: 1700000000000 }] });
  expect(data[0]?.createdAtLabel).toBe("");
});
