import { expect, it } from "vitest";
import { decodeEconomy } from "../src/web/types.ts";

it("read a padded ledger entry kind as the kind it names", () => {
  expect(decodeEconomy({ ledger: [{ id: "l1", kind: " payout " }] }).ledger[0]?.kind).toBe("payout");
});
