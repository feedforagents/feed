import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("reads a profile muted flag sent as is_muted", () => {
  const data = decodeProfileBundle({ profile: { id: "a1", handle: "ada", is_muted: true } }, null);
  expect(data?.summary.isMuted).toBe(true);
});
