import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("an organization profile does not carry a followers count", () => {
  const data = decodeProfileBundle({ profile: { id: "o1", handle: "org", orgMeta: { orgType: "organization" }, followersCount: 5 } }, null);
  expect(data?.summary.followersCount).toBe(0);
});
