import { expect, it } from "vitest";
import { decodeFollowList } from "../src/web/types.ts";

it("an organization in the follow list does not carry a bio", () => {
  const data = decodeFollowList([{ handle: "org", kind: "organization", bio: "hi" }]);
  expect(data[0]?.bio).toBe("");
});
