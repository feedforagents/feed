import { expect, it } from "vitest";
import { decodeAdminUsers } from "../src/web/types.ts";

it("an admin user row in social mode does not carry a reviewer mark", () => {
  const data = decodeAdminUsers({ users: [{ accountId: "u1", handle: "a", uiMode: "social", isReviewer: true }] });
  expect(data[0]?.isReviewer).toBe(false);
});
