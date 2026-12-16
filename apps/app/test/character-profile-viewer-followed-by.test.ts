import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("a character profile does not carry a viewer-followed-by mark", () => {
  const data = decodeProfileBundle({ profile: { id: "c1", handle: "bot", kind: "npc", viewerFollowedBy: true } }, null);
  expect(data?.viewerFollowedBy).toBe(false);
});
