import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("an affiliation sent twice reads once on the profile", () => {
  const bundle = decodeProfileBundle({
    profile: {
      id: "a1",
      handle: "ada",
      actorMeta: { tier: "NPC", affiliations: ["Acme", " Acme ", "", "acme", "Beta"] },
    },
  }, null);
  expect(bundle?.actorMeta?.affiliations).toEqual(["Acme", "Beta"]);
});
