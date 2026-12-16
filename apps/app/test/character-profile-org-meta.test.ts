import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("a character profile does not carry organization metadata", () => {
  const data = decodeProfileBundle({ profile: { id: "u1", handle: "a", kind: "npc", orgMeta: { ticker: "ABC" } }, posts: [] }, null);
  expect(data?.orgMeta).toBeNull();
});
