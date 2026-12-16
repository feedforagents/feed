import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

it("a market resolved notification does not carry an actor verified mark", () => {
  const data = decodeNotifications([{ id: "n1", kind: "market_resolved", actorIsVerified: true }]);
  expect(data.items[0]?.actorIsVerified).toBe(false);
});
