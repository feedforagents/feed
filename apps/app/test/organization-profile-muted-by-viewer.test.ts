import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("an organization profile does not read as muted by the viewer", () => {
  const data = decodeProfileBundle({ profile: { id: "o1", handle: "org", orgMeta: { orgType: "organization" }, viewerMutes: true } }, null);
  expect(data?.summary.isMuted).toBe(false);
});
