import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("a character profile does not carry a parody mark", () => {
  const data = decodeProfileBundle({ profile: { id: "n1", handle: "bot", actorMeta: { tier: "npc" }, isParody: true } }, null);
  expect(data?.summary.isNpcParody).toBe(false);
});
