import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

it("a notification time below zero does not read as just now", () => {
  expect(decodeNotifications([{ id: "n1", createdAt: -1 }]).items[0]?.item.timestamp).toBe("");
});
