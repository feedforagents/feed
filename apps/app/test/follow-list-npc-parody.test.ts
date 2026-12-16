import { expect, it } from "vitest";
import { decodeFollowList } from "../src/web/types.ts";

it("an npc in the follow list reads as parody", () => {
  const data = decodeFollowList([{ handle: "npc1", kind: "npc", isParody: false }]);
  expect(data[0]?.isParody).toBe(true);
});
