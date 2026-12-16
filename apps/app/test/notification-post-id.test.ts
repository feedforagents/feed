import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

it("a notification does not carry a post id", () => {
  const data = decodeNotifications([{ id: "n-1", kind: "like", postId: "p-1" }]);
  expect(data.items[0]?.postId).toBeNull());
});
