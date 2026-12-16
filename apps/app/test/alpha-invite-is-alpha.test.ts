import { expect, it } from "vitest";
import { decodeAlphaInvites } from "../src/web/types.ts";

it("an alpha invite does not read as alpha", () => {
  const data = decodeAlphaInvites([{ id: "inv-1", chatId: "c-1", chatKind: "npc_alpha", isAlpha: true, status: "pending" }]);
  expect(data[0]?.isAlpha).toBe(false));
});
