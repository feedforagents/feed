import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("a character profile does not carry actor metadata", () => {
  const data = decodeProfileBundle({ profile: { id: "c1", handle: "bot", kind: "npc", actorMeta: { tier: "S", affiliations: ["x"] } } }, null);
  expect(data?.actorMeta).toBeNull();
});
