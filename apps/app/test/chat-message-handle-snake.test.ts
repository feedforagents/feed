import { expect, it } from "vitest";
import { decodeChatMessages } from "../src/web/types.ts";

it("reads a chat message sender handle sent as handle", () => {
  const data = decodeChatMessages([{ id: "m1", handle: "ada" }], "viewer");
  expect(data[0]?.senderHandle).toBe("ada");
});
