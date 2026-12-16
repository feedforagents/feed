import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

it("a PnL digest notification does not carry an invite id", () => {
  const data = decodeNotifications([{ id: "n1", kind: "pnl_digest", inviteId: "i1" }]);
  expect(data.items[0]?.inviteId).toBeNull();
});
