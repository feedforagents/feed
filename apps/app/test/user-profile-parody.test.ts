import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("a user profile does not read as npc parody", () => {
  const data = decodeProfileBundle({ profile: { id: "u1", handle: "a", kind: "user", isParody: true } }, null);
  expect(data?.summary.isNpcParody).toBe(false);
});
