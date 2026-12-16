import { expect, it } from "vitest";
import { decodeFollowList } from "../src/web/types.ts";

it("an organization in the follow list does not read as parody", () => {
  const data = decodeFollowList([{ handle: "org", kind: "organization", isParody: true }]);
  expect(data[0]?.isParody).toBe(false);
});
