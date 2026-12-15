import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("your own profile does not read as followed or blocked by you", () => {
  const bundle = decodeProfileBundle({ profile: { id: "v1", handle: "v", viewerFollowedBy: true, viewerBlockedBy: true }, posts: [] }, "v1");
  expect(bundle?.viewerFollowedBy).toBe(false);
  expect(bundle?.viewerBlockedBy).toBe(false);
});
