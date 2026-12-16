import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("reads a profile followers count sent as followers_count", () => {
  const data = decodeProfileBundle({ profile: { id: "u-9", handle: "alpha", followers_count: 12 } }, null);
  expect(data?.summary.followersCount).toBe(12));
});
