import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("reads a profile following flag sent as viewer_follows", () => {
  const data = decodeProfileBundle({ profile: { id: "u-9", handle: "alpha", viewer_follows: true } }, null);
  expect(data?.summary.isFollowing).toBe(true));
});
