import { expect, it } from "vitest";
import { decodeUsersSearch } from "../src/web/types.ts";

it("a users-search actor does not read as followed by you", () => {
  const data = decodeUsersSearch([{ handle: "bot", kind: "npc", viewerFollows: true }]);
  expect(data.actors[0]?.viewerFollows).toBe(false);
});
