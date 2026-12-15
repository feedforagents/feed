import { expect, it } from "vitest";
import { decodeChatMessages } from "../src/web/types.ts";

it("a chat reaction count that is negative or fractional reads as a whole count", () => {
  const msgs = decodeChatMessages([{ id: "m1", reactions: [{ emoji: "x", count: -2 }, { emoji: "y", count: 2.7 }] }], "me");
  expect(msgs[0]?.reactions[0]?.count).toBe(0);
  expect(msgs[0]?.reactions[1]?.count).toBe(2);
});
