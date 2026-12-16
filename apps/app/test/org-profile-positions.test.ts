import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("an organization profile does not carry trading positions", () => {
  const data = decodeProfileBundle({ profile: { id: "o1", handle: "org", kind: "organization" }, positions: { predictionPositions: [{ marketId: "m1", shares: 100, side: "yes" }] } }, null);
  expect(data?.positions).toHaveLength(0);
});
