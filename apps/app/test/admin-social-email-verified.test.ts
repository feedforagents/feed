import { expect, it } from "vitest";
import { decodeAdminUsers } from "../src/web/types.ts";

it("an admin user row in social mode does not carry an email-verified time", () => {
  const data = decodeAdminUsers({ users: [{ accountId: "u1", handle: "a", uiMode: "social", emailVerifiedAt: 456 }] });
  expect(data[0]?.emailVerifiedAt).toBeNull();
});
