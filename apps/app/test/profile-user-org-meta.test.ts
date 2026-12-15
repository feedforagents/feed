import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("a user profile does not carry organization metadata", () => {
  const data = decodeProfileBundle({ profile: { id: "u1", handle: "a", kind: "user", orgMeta: { ticker: "ABC" } }, posts: [] }, null);
  expect(data?.orgMeta).toBeNull();
});
