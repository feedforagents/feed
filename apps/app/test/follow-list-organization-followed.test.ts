import { expect, it } from "vitest";
import { decodeFollowList } from "../src/web/types.ts";

it("an organization in the follow list does not read as followed by you", () => {
  const data = decodeFollowList([{ handle: "org", kind: "organization", viewerFollows: true }]);
  expect(data[0]?.viewerFollows).toBe(false);
});
