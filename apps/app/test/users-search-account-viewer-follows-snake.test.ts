import { expect, it } from "vitest";
import { decodeUsersSearch } from "../src/web/types.ts";

it("reads a user search account following flag sent as viewer_follows", () => {
  const data = decodeUsersSearch([{ handle: "alpha", viewer_follows: true }]);
  expect(data.accounts[0]?.viewerFollows).toBe(true);
});
