import { expect, it } from "vitest";
import { decodeChats } from "../src/web/types.ts";

it("a chat does not read with you as its owner", () => {
  const data = decodeChats([{ id: "c-1", createdBy: "me" }], "me");
  expect(data[0]?.isOwner).toBe(false);
});
