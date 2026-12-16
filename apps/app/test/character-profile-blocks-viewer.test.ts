import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("a character profile does not block the viewer", () => {
  const data = decodeProfileBundle({ profile: { id: "c1", handle: "bot", kind: "npc", viewerBlockedBy: true } }, null);
  expect(data?.viewerBlockedBy).toBe(false);
});
