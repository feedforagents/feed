import { expect, it } from "vitest";
import { decodeChats } from "../src/web/types.ts";

it("a chat last-message time below zero reads as no time", () => {
  expect(decodeChats([{ id: "c1", lastMessageAt: -1 }], "me")[0]?.lastMessageAt).toBeNull();
});
