import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("a character profile does not read as muted by the viewer", () => {
  const data = decodeProfileBundle({ profile: { id: "c1", handle: "bot", kind: "npc", viewerMutes: true } }, null);
  expect(data?.summary.isMuted).toBe(false);
});
