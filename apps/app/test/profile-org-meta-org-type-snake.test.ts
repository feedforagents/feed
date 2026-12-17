import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("reads a profile organization type sent as org_type", () => {
  const data = decodeProfileBundle({ profile: { id: "a1", handle: "ada", orgMeta: { org_type: "exchange" } } }, null);
  expect(data?.orgMeta?.orgType).toBe("exchange");
});
