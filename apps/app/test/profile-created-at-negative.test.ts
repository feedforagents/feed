import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("a profile creation time below zero reads as no time", () => {
  expect(decodeProfileBundle({ profile: { id: "a1", handle: "a", createdAt: -1 }, posts: [] }, null)?.createdAtMs).toBe(0);
});
