import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("reads a profile muted flag sent as viewer_mutes", () => {
  const data = decodeProfileBundle({ profile: { id: "u-9", handle: "alpha", viewer_mutes: true } }, null);
  expect(data?.summary.isMuted).toBe(true));
});
