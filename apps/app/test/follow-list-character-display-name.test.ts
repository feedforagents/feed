import { expect, it } from "vitest";
import { decodeFollowList } from "../src/web/types.ts";

it("a character in the follow list does not carry a display name", () => {
  const data = decodeFollowList([{ handle: "bot", kind: "npc", displayName: "Botty" }]);
  expect(data[0]?.displayName).toBe("bot");
});
