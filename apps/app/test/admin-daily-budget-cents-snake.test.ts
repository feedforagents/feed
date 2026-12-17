import { expect, it } from "vitest";
import { decodeAdminStatus } from "../src/web/types.ts";

it("reads admin daily budget sent as daily_budget_cents", () => {
  const data = decodeAdminStatus({ spend: { daily_budget_cents: 8888 } });
  expect(data.spend.dailyBudgetCents).toBe(8888);
});
