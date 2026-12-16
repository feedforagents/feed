import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("an organization profile does not carry a trade count", () => {
  const data = decodeProfileBundle({ profile: { id: "o1", handle: "acme", kind: "organization", tradeCount: 7 }, posts: [] }, null);
  expect(data?.tradeCount).toBeNull();
});
