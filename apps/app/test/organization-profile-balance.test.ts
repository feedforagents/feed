import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("an organization profile does not carry a balance", () => {
  const data = decodeProfileBundle({ profile: { id: "o1", handle: "org", kind: "organization", balanceCents: 500 } }, null);
  expect(data?.summary.balancePts).toBeUndefined();
});
