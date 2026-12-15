import { expect, it } from "vitest";
import { decodeAdminUsers } from "../src/web/types.ts";

it("read an admin user UI mode the way the viewer mode is read", () => {
  const users = decodeAdminUsers([
    { accountId: "a1", handle: "ada", uiMode: "Social" },
    { accountId: "a2", handle: "bob", uiMode: "SocialMode" },
    { accountId: "a3", handle: "cy", uiMode: "game" },
  ]);
  expect(users.map((u) => u.uiMode)).toEqual(["social", "social", "game"]);
});
