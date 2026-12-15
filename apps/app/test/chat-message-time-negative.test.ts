import { expect, it } from "vitest";
import { decodeChatMessages } from "../src/web/types.ts";

it("a chat message time below zero does not read as just now", () => {
  expect(decodeChatMessages([{ id: "m1", createdAt: -1 }], "me")[0]?.timestamp).toBe("");
});
