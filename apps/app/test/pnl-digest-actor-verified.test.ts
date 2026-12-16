import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

it("a PnL digest notification does not carry an actor verified mark", () => {
  const data = decodeNotifications([{ id: "n1", kind: "pnl_digest", actorIsVerified: true }]);
  expect(data.items[0]?.actorIsVerified).toBe(false);
});
