import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("reads a profile posts count sent as posts_count", () => {
  const data = decodeProfileBundle({ profile: { id: "u-9", handle: "alpha", posts_count: 7 } }, null);
  expect(data?.postsCount).toBe(7));
});
