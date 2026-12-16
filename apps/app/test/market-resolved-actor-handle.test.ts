import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

it("a market resolved notification does not carry an actor handle", () => {
  const data = decodeNotifications([{ id: "n1", kind: "market_resolved", actorHandle: "ada" }]);
  expect(data.items[0]?.item.actorHandle).toBeUndefined();
});
