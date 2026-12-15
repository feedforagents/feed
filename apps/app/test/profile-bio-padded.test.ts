import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("read a padded profile bio as the bio it names", () => {
  const bundle = decodeProfileBundle({ profile: { id: "u1", handle: "ada", bio: " mine " } }, null);
  expect(bundle?.summary.bio).toBe("mine");
});
