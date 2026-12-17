import { expect, it } from "vitest";
import { decodeUsersSearch } from "../src/web/types.ts";

it("reads a users-search actor following flag sent as is_following", () => {
  const data = decodeUsersSearch([{ handle: "h1", isNpc: true, is_following: true }]);
  expect(data.actors[0]?.viewerFollows).toBe(true);
});
