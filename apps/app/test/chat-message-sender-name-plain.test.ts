import { expect, it } from "vitest";
import { decodeChatMessages } from "../src/web/types.ts";

it("reads a chat message sender name sent as name", () => {
  const data = decodeChatMessages([{ id: "m1", name: "Ada Lovelace" }], "viewer");
  expect(data[0]?.senderName).toBe("Ada Lovelace");
});
