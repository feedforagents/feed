import { expect, it } from "vitest";
import { decodeAdminUsers } from "../src/web/types.ts";

it("an admin user row in social mode does not carry a display name", () => {
  const data = decodeAdminUsers({ users: [{ accountId: "u1", handle: "a", displayName: "Alice", uiMode: "social" }] });
  expect(data[0]?.displayName).toBe("a");
});
