import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("reads a profile balance sent as balance_cents", () => {
  const data = decodeProfileBundle({ profile: { id: "u-9", handle: "alpha", balance_cents: 12345 } }, null);
  expect(data?.summary.balancePts).toBeDefined());
});
