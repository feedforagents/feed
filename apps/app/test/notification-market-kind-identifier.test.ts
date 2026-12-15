import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

it("a notification market kind follows its market identifier", () => {
  const data = decodeNotifications({ notifications: [{ id: "n1", kind: "market_resolved", marketKind: "perp", marketId: "m1" }] });
  expect(data.items[0]?.marketKind).toBe("prediction");
});
