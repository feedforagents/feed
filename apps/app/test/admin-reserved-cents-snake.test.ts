import { expect, it } from "vitest";
import { decodeAdminStatus } from "../src/web/types.ts";

it("reads admin reserved spend sent as reserved_cents", () => {
  const data = decodeAdminStatus({ spend: { reserved_cents: 2222 } });
  expect(data.spend.reservedCents).toBe(2222);
});
