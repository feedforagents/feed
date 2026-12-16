import { expect, it } from "vitest";
import { decodeUsersSearch } from "../src/web/types.ts";

it("reads a user search actor following flag sent as viewer_follows", () => {
  const data = decodeUsersSearch([{ handle: "alpha", kind: "npc", viewer_follows: true }]);
  expect(data.actors[0]?.viewerFollows).toBe(true);
});
