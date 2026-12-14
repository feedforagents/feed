import { expect, it } from "vitest";
import { decodeAlphaInvites } from "../src/web/types.ts";

it("an alpha invite sent twice reads as one invite", () => {
  const invites = decodeAlphaInvites([
    { id: "i1", chatId: "c1", chatTitle: "First" },
    { id: "i1", chatId: "c1", chatTitle: "Second" },
    { id: "i2", chatId: "c2", chatTitle: "Other" },
  ]);
  expect(invites.map((inv) => inv.id)).toEqual(["i1", "i2"]);
  expect(invites[0]?.chatTitle).toBe("First");
});
