import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("an organization profile does not carry a joined label", () => {
  const data = decodeProfileBundle({ profile: { id: "o1", handle: "org", orgMeta: { orgType: "organization" }, createdAt: 1700000000000 } }, null);
  expect(data?.summary.joinedLabel).toBeUndefined();
});
