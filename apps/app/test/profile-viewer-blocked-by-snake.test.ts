import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("reads a profile blocked-by flag sent as viewer_blocked_by", () => {
  const data = decodeProfileBundle({ profile: { id: "u-9", handle: "alpha", viewer_blocked_by: true } }, null);
  expect(data?.viewerBlockedBy).toBe(true));
});
