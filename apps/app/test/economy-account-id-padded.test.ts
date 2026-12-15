import { expect, it } from "vitest";
import { decodeEconomy } from "../src/web/types.ts";

it("read a padded economy account id as the bare id", () => {
  const payload = decodeEconomy({ economy: { accountId: " acct-1 " } });
  expect(payload.economy?.accountId).toBe("acct-1");
});
