import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("a profile the viewer follows does not read as having no followers", () => {
  const bundle = decodeProfileBundle({ profile: { id: "u1", handle: "a", followersCount: 0, viewerFollows: true } }, null);
  expect(bundle?.summary.followersCount).toBe(1);
});
