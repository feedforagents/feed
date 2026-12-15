import { expect, it } from "vitest";
import { decodeChatMessages } from "../src/web/types.ts";

it("read padded chat message content as the text it names", () => {
  expect(decodeChatMessages([{ id: "m1", content: " hi " }], "u1")[0]?.content).toBe("hi");
});
