import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("read a profile created-at sent as an ISO timestamp", () => {
  const bundle = decodeProfileBundle({ profile: { id: "a1", handle: "farhan", createdAt: "2023-11-14T22:13:20.000Z" } }, null);
  expect(bundle?.createdAtMs).toBe(1_700_000_000_000);
  expect(bundle?.summary.joinedLabel).toBe("Joined Nov 2023");
});
