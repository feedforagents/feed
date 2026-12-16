import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("reads a profile followed-by flag sent as viewer_followed_by", () => {
  const data = decodeProfileBundle({ profile: { id: "u-9", handle: "alpha", viewer_followed_by: true } }, null);
  expect(data?.viewerFollowedBy).toBe(true));
});
