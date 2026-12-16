import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("your own profile does not read as blocked by yourself", () => {
  const data = decodeProfileBundle({ profile: { id: "u1", handle: "a", viewerBlocks: true }, posts: [] }, "u1");
  expect(data?.summary.isBlocked).toBe(false);
});
