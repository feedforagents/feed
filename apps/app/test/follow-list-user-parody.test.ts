import { expect, it } from "vitest";
import { decodeFollowList } from "../src/web/types.ts";

it("a user in the follow list does not read as parody", () => {
  const data = decodeFollowList([{ handle: "a", kind: "user", isParody: true }]);
  expect(data[0]?.isParody).toBe(false);
});
