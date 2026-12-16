import { expect, it } from "vitest";
import { decodeChats } from "../src/web/types.ts";

it("an alpha chat does not read as blocked", () => {
  const data = decodeChats([{ id: "c1", kind: "npc_alpha", isBlocked: true }], "u1");
  expect(data[0]?.isBlocked).toBe(false);
});
