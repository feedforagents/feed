import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("read a padded post author kind as the kind it names", () => {
  expect(decodePost({ id: "p1", authorKind: " npc " })?.authorKind).toBe("npc");
});
