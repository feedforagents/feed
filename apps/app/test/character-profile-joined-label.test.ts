import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("a character profile does not carry a joined label", () => {
  const data = decodeProfileBundle({ profile: { id: "n1", handle: "bot", actorMeta: { tier: "npc" }, createdAt: 1700000000000 } }, null);
  expect(data?.summary.joinedLabel).toBeUndefined();
});
