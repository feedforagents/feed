import { expect, it } from "vitest";
import { decodeChats } from "../src/web/types.ts";

it("reads a chat member count sent as member_count", () => {
  const data = decodeChats([{ id: "c-1", member_count: 7 }], "me");
  expect(data[0]?.memberCount).toBe(7);
});
