import { describe, expect, test } from "vitest";
import { getToolDefinition, validateToolArguments } from "../src/tool-catalog.ts";

const TRADE_CALLS = [
  ["buy_prediction", { marketId: "seed-market-1", side: "yes", amountPts: 5 }],
  ["sell_prediction", { marketId: "seed-market-1", side: "yes", shares: 1.5 }],
  ["open_perp", { ticker: "SAMALT", side: "long", collateralPts: 5, leverage: 3 }],
  ["close_perp", { positionId: "position-1" }],
] as const;

describe("MCP trade idempotencyKey validation", () => {
  test("rejects a whitespace-only idempotencyKey instead of dropping it", () => {
    for (const [name, args] of TRADE_CALLS) {
      const definition = getToolDefinition(name);
      expect(definition, name).toBeDefined();
      if (!definition) continue;
      for (const blank of ["   ", "\t\n", "\u200b", "\u200b\u2060", "\ufeff"]) {
        const result = validateToolArguments(definition, { ...args, idempotencyKey: blank });
        expect(result.ok, `${name} ${JSON.stringify(blank)}`).toBe(false);
        if (!result.ok) expect(result.message).toContain("idempotencyKey");
      }
      expect(validateToolArguments(definition, { ...args, idempotencyKey: "retry-1" }).ok, name).toBe(true);
      expect(validateToolArguments(definition, args).ok, name).toBe(true);
    }
  });
});
