import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

it("a market resolved notification does not carry an actor name", () => {
  const data = decodeNotifications([{ id: "n1", kind: "market_resolved", actorName: "Ada" }]);
  expect(data.items[0]?.item.actorName).toBeUndefined();
});
