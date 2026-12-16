import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("an organization profile does not carry an open position count", () => {
  const data = decodeProfileBundle({ profile: { id: "o1", handle: "org", kind: "organization", openPositionCount: 3 } }, null);
  expect(data?.openPositionCount).toBeNull();
});
