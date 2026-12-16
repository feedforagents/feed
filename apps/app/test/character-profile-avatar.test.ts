import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("a character profile does not carry an avatar", () => {
  const data = decodeProfileBundle({ profile: { id: "n1", handle: "bot", actorMeta: { tier: "npc" }, avatarUrl: "a.png" } }, null);
  expect(data?.summary.avatarUrl).toBeUndefined();
});
