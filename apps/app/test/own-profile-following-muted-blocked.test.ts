import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("your own profile does not read as following, muting or blocking yourself", () => {
  const data = decodeProfileBundle({ profile: { id: "u1", handle: "a", viewerFollows: true, viewerMutes: true, viewerBlocks: true } }, "u1");
  expect(data?.summary.isFollowing).toBe(false);
  expect(data?.summary.isMuted).toBe(false);
  expect(data?.summary.isBlocked).toBe(false);
});
