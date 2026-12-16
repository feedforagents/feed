import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("reads a profile display name sent as display_name", () => {
  const data = decodeProfileBundle({ profile: { id: "u-9", handle: "alpha", display_name: "Alpha One" } }, null);
  expect(data?.summary.displayName).toBe("Alpha One"));
});
