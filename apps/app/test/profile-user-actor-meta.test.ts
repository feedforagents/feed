import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("a user profile does not carry actor metadata", () => {
  const data = decodeProfileBundle({ profile: { id: "u1", handle: "a", kind: "user", actorMeta: { tier: "2" } }, posts: [] }, null);
  expect(data?.actorMeta).toBeNull();
});
