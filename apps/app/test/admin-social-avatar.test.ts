import { expect, it } from "vitest";
import { decodeAdminUsers } from "../src/web/types.ts";

it("an admin user row in social mode does not carry an avatar", () => {
  const data = decodeAdminUsers({ users: [{ accountId: "u1", handle: "a", uiMode: "social", avatarUrl: "a.png" }] });
  expect(data[0]?.avatarUrl).toBeNull();
});
