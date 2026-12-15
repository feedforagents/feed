import { expect, it } from "vitest";
import { decodeAlphaInvites } from "../src/web/types.ts";

it("an alpha invite isAlpha reads from its chat kind", () => {
  expect(decodeAlphaInvites([{ id: "i1", chatKind: "npc_alpha", isAlpha: false }])[0]?.isAlpha).toBe(true);
});
