// spec/markets/economy.md, "Story: Trade with fixed starting capital and rank by net profit"
import { expect, it } from "vitest";
import { decodeEconomy } from "../src/web/types.ts";

it("reads a ledger entry kind with trailing punctuation as the bare kind", () => {
  for (const suffix of ["!", "_"]) {
    const payload = decodeEconomy({ ledger: [{ id: "l1", kind: `trade_fee${suffix}`, deltaCents: -5 }] });
    expect(payload.ledger[0]?.kind).toBe("trade_fee");
    const fallback = decodeEconomy({ ledger: [{ id: "l1", kind: "trade_fee2", deltaCents: -5 }] });
    expect(fallback.ledger[0]?.kind).toBe("trade_fee2");
  }
});

it("keeps trade_feeA distinct from trade_fee", () => {
  expect(decodeEconomy({ ledger: [{ id: "l1", kind: "trade_feeA", deltaCents: -5 }] }).ledger[0]?.kind).toBe("trade_feeA");
});
