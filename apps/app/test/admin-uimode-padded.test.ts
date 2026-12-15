import { expect, it } from "vitest";
import { decodeAdminUsers } from "../src/web/types.ts";

it("read a padded admin user UI mode as the mode it names", () => {
  const rows = decodeAdminUsers([{ accountId: "a1", handle: "alice", uiMode: " social " }]);
  expect(rows[0]?.uiMode).toBe("social");
});
