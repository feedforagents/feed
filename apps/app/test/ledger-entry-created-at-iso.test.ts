import { expect, it } from "vitest";
import { decodeEconomy } from "../src/web/types.ts";

it("read a ledger entry created-at sent as an ISO timestamp", () => {
  const payload = decodeEconomy({ ledger: [{ id: "l1", deltaCents: 100, createdAt: "2023-11-14T22:13:20.000Z" }] });
  expect(payload.ledger[0]?.createdAtMs).toBe(1_700_000_000_000);
  expect(payload.ledger[0]?.timestamp).toMatch(/^2023-11-1[45]$/u);
});
