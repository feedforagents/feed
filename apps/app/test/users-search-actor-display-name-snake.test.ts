import { expect, it } from "vitest";
import { decodeUsersSearch } from "../src/web/types.ts";

it("reads a users-search actor display name sent as display_name", () => {
  const data = decodeUsersSearch([{ handle: "alpha", isNpc: true, display_name: "Alpha A" }]);
  expect(data.actors[0]?.name).toBe("Alpha A");
});
