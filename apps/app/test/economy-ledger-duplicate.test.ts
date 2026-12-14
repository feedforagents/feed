import { expect, it } from "vitest";
import { decodeEconomy } from "../src/web/types.ts";

it("a ledger entry sent twice reads once in the economy history", () => {
  const { ledger } = decodeEconomy({
    ledger: [
      { id: "l1", kind: "grant", deltaCents: 10000, balanceAfterCents: 10000 },
      { id: "l1", kind: "grant", deltaCents: 10000, balanceAfterCents: 10000 },
      { id: "l2", kind: "fee", deltaCents: -25, balanceAfterCents: 9975 },
    ],
  });
  expect(ledger.map((entry) => entry.id)).toEqual(["l1", "l2"]);
});
