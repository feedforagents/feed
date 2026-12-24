import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("an organization profile does not carry actor metadata", () => {
  const data = decodeProfileBundle({ profile: { id: "o1", handle: "org", kind: "organization", actorMeta: { tier: "S", affiliations: [] } } }, null);
  expect(data?.actorMeta).toBeNull();
});
