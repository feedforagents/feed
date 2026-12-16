import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("an organization profile does not carry a banner", () => {
  const data = decodeProfileBundle({ profile: { id: "o1", handle: "org", orgMeta: { orgType: "organization" }, bannerUrl: "b.png" } }, null);
  expect(data?.summary.bannerUrl).toBeUndefined();
});
