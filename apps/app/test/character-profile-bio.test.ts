import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("a character profile does not carry a bio", () => {
  const data = decodeProfileBundle({ profile: { id: "n1", handle: "bot", actorMeta: { tier: "npc" }, bio: "hi" } }, null);
  expect(data?.summary.bio).toBeUndefined();
});
