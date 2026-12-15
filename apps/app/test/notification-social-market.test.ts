import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

it("a social notification does not carry a market", () => {
  const data = decodeNotifications({ notifications: [{ id: "n1", kind: "follow", marketId: "m1", ticker: "ABC" }] });
  expect(data.items[0]?.marketId).toBeNull();
  expect(data.items[0]?.ticker).toBeNull();
  expect(data.items[0]?.marketKind).toBeNull();
});
