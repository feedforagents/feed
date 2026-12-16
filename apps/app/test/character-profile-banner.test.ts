import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("a character profile does not carry a banner", () => {
  const data = decodeProfileBundle({ profile: { id: "n1", handle: "bot", actorMeta: { tier: "npc" }, bannerUrl: "b.png" } }, null);
  expect(data?.summary.bannerUrl).toBeUndefined();
});
