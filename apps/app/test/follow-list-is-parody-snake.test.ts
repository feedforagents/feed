import { expect, it } from "vitest";
import { decodeFollowList } from "../src/web/types.ts";

it("reads a follow list parody flag sent as is_parody", () => {
  const data = decodeFollowList([{ handle: "alpha", is_parody: true }]);
  expect(data[0]?.isParody).toBe(true);
});
