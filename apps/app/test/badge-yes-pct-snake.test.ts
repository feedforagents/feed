import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("reads a prediction badge yes percent sent as yes_pct", () => {
  const data = decodePost({ id: "p-1", marketBadge: { kind: "prediction", ticker: "BTC", yes_pct: 73 } });
  expect(data?.card.marketBadge?.oddsPct).toBe(73);
});
