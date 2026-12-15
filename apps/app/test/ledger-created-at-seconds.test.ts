import { expect, it } from "vitest";
import { decodeEconomy } from "../src/web/types.ts";

it("read a ledger entry created-at in seconds as milliseconds", () => {
  const payload = decodeEconomy({ ledger: [{ id: "l1", kind: "grant", createdAt: 1_700_000_000 }] });
  expect(payload.ledger[0]?.createdAtMs).toBe(1_700_000_000_000);
});
