import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("a character profile does not read as followed by the viewer", () => {
  const data = decodeProfileBundle({ profile: { id: "c1", handle: "bot", kind: "npc", viewerFollows: true } }, null);
  expect(data?.summary.isFollowing).toBe(false);
});
