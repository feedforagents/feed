import { expect, it } from "vitest";
import { decodeAdminStatus } from "../src/web/types.ts";

it("reads admin remaining spend sent as remaining_cents", () => {
  const data = decodeAdminStatus({ spend: { remaining_cents: 5555 } });
  expect(data.spend.remainingCents).toBe(5555);
});
