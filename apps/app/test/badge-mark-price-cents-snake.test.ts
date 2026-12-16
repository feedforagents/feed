import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("reads a perp badge mark price sent as mark_price_cents", () => {
  const data = decodePost({ id: "p-1", marketBadge: { kind: "perp", ticker: "BTC", mark_price_cents: 12345 } });
  expect(data?.card.marketBadge?.label).toContain("·");
});
