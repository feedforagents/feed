// spec/markets/economy.md, "Story: Trade with fixed starting capital and rank by net profit"
import { expect, it } from "vitest";
import { decodeEconomy } from "../src/web/types.ts";

it("reads a ledger entry kind with trailing punctuation as the bare kind", () => {
  const payload = decodeEconomy({ ledger: [{ id: "l1", kind: "trade_fee!", deltaCents: -5 }] });
  expect(payload.ledger[0]?.kind).toBe("trade_fee");
  const fallback = decodeEconomy({ ledger: [{ id: "l1", kind: "trade_fee2", deltaCents: -5 }] });
  expect(fallback.ledger[0]?.kind).toBe("trade_fee2");
});

it("reads a ledger entry kind with trailing punctuation as the bare kind (trailing underscore)", () => {
  const payload = decodeEconomy({ ledger: [{ id: "l1", kind: "trade_fee_", deltaCents: -5 }] });
  expect(payload.ledger[0]?.kind).toBe("trade_fee");
  const fallback = decodeEconomy({ ledger: [{ id: "l1", kind: "trade_fee2", deltaCents: -5 }] });
  expect(fallback.ledger[0]?.kind).toBe("trade_fee2");
});

it("keeps trade_feeA distinct from trade_fee", () => {
  expect(decodeEconomy({ ledger: [{ id: "l1", kind: "trade_feeA", deltaCents: -5 }] }).ledger[0]?.kind).toBe("trade_feeA");
});
