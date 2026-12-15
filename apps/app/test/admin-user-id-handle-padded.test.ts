import { expect, it } from "vitest";
import { decodeAdminUsers } from "../src/web/types.ts";

it("read a padded admin user account id and handle as the bare values", () => {
  const users = decodeAdminUsers([{ accountId: " acct1 ", handle: " farhan " }]);
  expect(users[0]?.accountId).toBe("acct1");
  expect(users[0]?.handle).toBe("farhan");
});
