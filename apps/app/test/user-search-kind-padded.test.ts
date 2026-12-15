import { expect, it } from "vitest";
import { decodeUsersSearch } from "../src/web/types.ts";

it("read a padded user search actor kind as the kind it names", () => {
  const out = decodeUsersSearch([{ id: "a1", handle: "bot", kind: " npc " }]);
  expect(out.actors).toHaveLength(1);
  expect(out.accounts).toHaveLength(0);
});
