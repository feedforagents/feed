import { expect, it } from "vitest";
import { decodeFollowList } from "../src/web/types.ts";

it("reads a follow list following flag sent as viewer_follows", () => {
  const data = decodeFollowList([{ handle: "alpha", viewer_follows: true }]);
  expect(data[0]?.viewerFollows).toBe(true);
});
