import { expect, it } from "vitest";
import { decodeAdminUsers } from "../src/web/types.ts";

it("an admin user row with no email does not read as email verified", () => {
  const data = decodeAdminUsers([{ accountId: "u1", handle: "a", emailVerifiedAt: 123 }]);
  expect(data[0]?.emailVerifiedAt).toBeNull();
});
