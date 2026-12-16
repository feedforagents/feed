import { expect, it } from "vitest";
import { decodeFeedPage } from "../src/web/types.ts";

it("reads a feed page cursor sent as next_cursor", () => {
  const data = decodeFeedPage({ items: [{ id: "p-1" }], next_cursor: "cur-2" });
  expect(data.nextCursor).toBe("cur-2");
});
