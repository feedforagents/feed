import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

it("a follow notification does not carry a post id", () => {
  const data = decodeNotifications({ notifications: [{ id: "n1", kind: "follow", postId: "p1" }] });
  expect(data.items[0]?.postId).toBeNull();
});
