import { expect, it } from "vitest";
import { decodeFollowList } from "../src/web/types.ts";

it("reads a follow list following flag sent as is_following", () => {
  const data = decodeFollowList([{ handle: "h1", is_following: true }]);
  expect(data[0]?.viewerFollows).toBe(true);
});
