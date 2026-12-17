import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("reads a profile npc flag sent as is_npc", () => {
  const data = decodeProfileBundle({ profile: { id: "a1", handle: "ada", is_npc: true } }, null);
  expect(data?.summary.isNpcParody).toBe(true);
});
