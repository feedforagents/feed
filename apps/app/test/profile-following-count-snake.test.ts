import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("reads a profile following count sent as following_count", () => {
  const data = decodeProfileBundle({ profile: { id: "u-9", handle: "alpha", following_count: 3 } }, null);
  expect(data?.summary.followingCount).toBe(3));
});
