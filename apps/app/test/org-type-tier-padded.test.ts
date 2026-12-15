import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("read a padded profile org type and actor tier as the values they name", () => {
  const bundle = decodeProfileBundle({ profile: { id: "a1", handle: "alice", actorMeta: { tier: " S ", affiliations: [] }, orgMeta: { orgType: " dao " } } }, null);
  expect(bundle?.actorMeta?.tier).toBe("S");
  expect(bundle?.orgMeta?.orgType).toBe("dao");
});
