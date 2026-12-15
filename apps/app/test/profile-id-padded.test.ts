import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("read a padded profile id as the bare id", () => {
  const bundle = decodeProfileBundle(
    { profile: { id: " acct1 ", handle: "farhan" }, posts: [] },
    "acct1",
  );
  expect(bundle?.id).toBe("acct1");
  expect(bundle?.summary.isOwnProfile).toBe(true);
});
