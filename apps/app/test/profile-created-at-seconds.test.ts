import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("read a profile created-at in seconds as milliseconds", () => {
  const bundle = decodeProfileBundle({ profile: { id: "acct1", handle: "farhan", createdAt: 1_700_000_000 } }, null);
  expect(bundle?.createdAtMs).toBe(1_700_000_000_000);
  expect(bundle?.summary.joinedLabel).toBe("Joined Nov 2023");
});
