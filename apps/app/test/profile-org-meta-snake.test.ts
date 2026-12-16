import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("reads profile organization metadata sent as org_meta", () => {
  const data = decodeProfileBundle({ profile: { id: "u-9", handle: "alpha", org_meta: { ticker: "ABC" } },  }, null);
  expect(data?.orgMeta?.ticker).toBe("ABC"));
});
