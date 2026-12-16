import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("an organization profile does not read as blocked by the viewer", () => {
  const data = decodeProfileBundle({ profile: { id: "o1", handle: "org", orgMeta: { orgType: "organization" }, viewerBlocks: true } }, null);
  expect(data?.summary.isBlocked).toBe(false);
});
