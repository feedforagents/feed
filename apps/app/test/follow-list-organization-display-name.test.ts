import { expect, it } from "vitest";
import { decodeFollowList } from "../src/web/types.ts";

it("an organization in the follow list does not carry a display name", () => {
  const data = decodeFollowList([{ handle: "org", kind: "organization", displayName: "Orggy" }]);
  expect(data[0]?.displayName).toBe("org");
});
