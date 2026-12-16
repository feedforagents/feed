import { expect, it } from "vitest";
import { decodeFollowList } from "../src/web/types.ts";

it("an organization in the follow list does not carry an avatar", () => {
  const data = decodeFollowList([{ handle: "org", kind: "organization", avatarUrl: "a.png" }]);
  expect(data[0]?.avatarUrl).toBeNull();
});
