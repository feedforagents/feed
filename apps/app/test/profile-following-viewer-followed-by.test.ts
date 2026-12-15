import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("a profile that follows the viewer does not read as following nobody", () => {
  const bundle = decodeProfileBundle({ profile: { id: "u1", handle: "a", followingCount: 0, viewerFollowedBy: true } }, null);
  expect(bundle?.summary.followingCount).toBe(1);
});
