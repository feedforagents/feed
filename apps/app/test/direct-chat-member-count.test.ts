import { expect, it } from "vitest";
import { decodeChats } from "../src/web/types.ts";

it("a direct chat member count above two reads at two", () => {
  const data = decodeChats([{ id: "c1", kind: "direct", memberCount: 5 }], "u1");
  expect(data[0]?.memberCount).toBe(2);
});
