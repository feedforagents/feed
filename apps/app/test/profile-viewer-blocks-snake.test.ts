import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("reads a profile blocked flag sent as viewer_blocks", () => {
  const data = decodeProfileBundle({ profile: { id: "u-9", handle: "alpha", viewer_blocks: true } }, null);
  expect(data?.summary.isBlocked).toBe(true));
});
