import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("an organization profile does not read as followed by the viewer", () => {
  const data = decodeProfileBundle({ profile: { id: "o1", handle: "org", orgMeta: { orgType: "organization" }, viewerFollows: true } }, null);
  expect(data?.summary.isFollowing).toBe(false);
});
