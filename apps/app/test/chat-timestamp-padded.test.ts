import { expect, it } from "vitest";
import { decodeChatMessages } from "../src/web/types.ts";

it("read a padded chat message timestamp as the time it names", () => {
  expect(decodeChatMessages([{ id: "m1", timestamp: " 5m " }], "u1")[0]?.timestamp).toBe("5m");
});
