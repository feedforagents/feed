import { expect, it } from "vitest";
import { decodeAdminUsers } from "../src/web/types.ts";

it("an admin user with no verified email does not carry a masked email", () => {
  const data = decodeAdminUsers([{ accountId: "u1", handle: "a", emailMasked: "a***@example.com" }]);
  expect(data[0]?.emailMasked).toBeNull();
});
