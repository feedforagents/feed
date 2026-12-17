import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("reads a profile blocked flag sent as is_blocked", () => {
  const data = decodeProfileBundle({ profile: { id: "a1", handle: "ada", is_blocked: true } }, null);
  expect(data?.summary.isBlocked).toBe(true);
});
