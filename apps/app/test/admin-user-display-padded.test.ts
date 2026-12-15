import { expect, it } from "vitest";
import { decodeAdminUsers } from "../src/web/types.ts";

it("read a padded admin user display name, avatar and masked email as the values they name", () => {
  const users = decodeAdminUsers([{ accountId: "u1", handle: "ada", displayName: " Ada ", avatarUrl: " https://example.com/a.png ", emailMasked: " a***@example.com " }]);
  expect(users[0]?.displayName).toBe("Ada");
  expect(users[0]?.avatarUrl).toBe("https://example.com/a.png");
  expect(users[0]?.emailMasked).toBe("a***@example.com");
});
