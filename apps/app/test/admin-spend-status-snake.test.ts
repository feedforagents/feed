import { expect, it } from "vitest";
import { decodeAdminStatus } from "../src/web/types.ts";

it("reads admin spend status sent as spend_status", () => {
  const data = decodeAdminStatus({ spend_status: { dailyBudgetCents: 7777 } });
  expect(data.spend.dailyBudgetCents).toBe(7777);
});
