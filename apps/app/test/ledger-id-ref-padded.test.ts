import { expect, it } from "vitest";
import { decodeEconomy } from "../src/web/types.ts";

it("read a padded ledger entry id and ref as the bare ids", () => {
  const payload = decodeEconomy({ ledger: [{ id: " e1 ", refId: " p1 " }] });
  expect(payload.ledger[0]?.id).toBe("e1");
  expect(payload.ledger[0]?.refId).toBe("p1");
});
