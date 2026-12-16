import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

it("a market resolved notification does not carry an actor avatar", () => {
  const data = decodeNotifications([{ id: "n1", kind: "market_resolved", actorAvatarUrl: "https://example.com/a.png" }]);
  expect(data.items[0]?.item.actorAvatarUrl).toBeUndefined();
});
