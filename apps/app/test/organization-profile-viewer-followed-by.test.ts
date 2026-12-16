import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("an organization profile does not carry a viewer-followed-by mark", () => {
  const data = decodeProfileBundle({ profile: { id: "o1", handle: "org", orgMeta: { orgType: "organization" }, viewerFollowedBy: true } }, null);
  expect(data?.viewerFollowedBy).toBe(false);
});
