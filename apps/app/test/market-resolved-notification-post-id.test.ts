import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

it("a market resolved notification does not carry a post id", () => {
  const data = decodeNotifications([{ id: "n1", kind: "market_resolved", postId: "p1" }]);
  expect(data.items[0]?.postId).toBeNull();
});
