import { expect, it } from "vitest";
import { decodeChats } from "../src/web/types.ts";

it("a non-finite chat last-message time is not read as a time", () => {
  const chats = decodeChats([
    { id: "c1", lastMessageAt: Number.NaN },
    { id: "c2", lastMessageAt: Number.POSITIVE_INFINITY },
    { id: "c3", lastMessageAt: 1700000000000 },
  ], "me");
  expect(chats.map((c) => c.lastMessageAt)).toEqual([null, null, 1700000000000]);
});
