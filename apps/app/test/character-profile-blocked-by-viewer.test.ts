import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("a character profile does not read as blocked by the viewer", () => {
  const data = decodeProfileBundle({ profile: { id: "c1", handle: "bot", kind: "npc", viewerBlocks: true } }, null);
  expect(data?.summary.isBlocked).toBe(false);
});
