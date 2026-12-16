import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

it("a prediction notification does not carry a perp ticker", () => {
  const data = decodeNotifications([{ id: "n1", kind: "market_resolved", marketKind: "prediction", marketId: "m1", ticker: "ABC" }]);
  expect(data.items[0]?.ticker).toBeNull();
});
