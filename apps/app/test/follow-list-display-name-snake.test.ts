import { expect, it } from "vitest";
import { decodeFollowList } from "../src/web/types.ts";

it("reads a follow list display name sent as display_name", () => {
  const data = decodeFollowList([{ handle: "alpha", display_name: "Alpha One" }]);
  expect(data[0]?.displayName).toBe("Alpha One");
});
