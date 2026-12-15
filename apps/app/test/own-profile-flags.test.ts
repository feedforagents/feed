import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("your own profile does not read as followed, muted or blocked by you", () => {
  const bundle = decodeProfileBundle({ profile: { id: "v1", handle: "v", viewerFollows: true, viewerMutes: true, viewerBlocks: true }, posts: [] }, "v1");
  expect(bundle?.summary.isFollowing).toBe(false);
  expect(bundle?.summary.isMuted).toBe(false);
  expect(bundle?.summary.isBlocked).toBe(false);
});
