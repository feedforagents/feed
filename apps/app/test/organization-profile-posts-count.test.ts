import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("an organization profile does not carry a posts count", () => {
  const data = decodeProfileBundle({ profile: { id: "o1", handle: "org", orgMeta: { orgType: "organization" }, postsCount: 9 } }, null);
  expect(data?.postsCount).toBe(0);
});
