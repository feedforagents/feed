import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("a character profile does not carry a posts count", () => {
  const data = decodeProfileBundle({ profile: { id: "c1", handle: "bot", kind: "npc", postsCount: 9 } }, null);
  expect(data?.postsCount).toBe(0);
});
