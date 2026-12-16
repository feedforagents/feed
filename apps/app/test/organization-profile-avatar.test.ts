import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("an organization profile does not carry an avatar", () => {
  const data = decodeProfileBundle({ profile: { id: "o1", handle: "org", orgMeta: { orgType: "organization" }, avatarUrl: "a.png" } }, null);
  expect(data?.summary.avatarUrl).toBeUndefined();
});
