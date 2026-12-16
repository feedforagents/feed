import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

it("a notification that is not a market event does not carry a ticker", () => {
  const data = decodeNotifications([{ id: "n1", kind: "like", ticker: "ABC" }]);
  expect(data.items[0]?.ticker).toBeNull();
});
