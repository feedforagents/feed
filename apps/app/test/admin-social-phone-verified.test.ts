import { expect, it } from "vitest";
import { decodeAdminUsers } from "../src/web/types.ts";

it("an admin user row in social mode does not carry a phone-verified time", () => {
  const data = decodeAdminUsers({ users: [{ accountId: "u1", handle: "a", uiMode: "social", phoneVerifiedAt: 123 }] });
  expect(data[0]?.phoneVerifiedAt).toBeNull();
});
