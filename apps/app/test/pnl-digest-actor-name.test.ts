import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

it("a PnL digest notification does not carry an actor name", () => {
  const data = decodeNotifications([{ id: "n1", kind: "pnl_digest", actorName: "Ada" }]);
  expect(data.items[0]?.item.actorName).toBeUndefined();
});
