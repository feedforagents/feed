import { expect, it } from "vitest";
import { decodeAdminStatus } from "../src/web/types.ts";

it("reads admin confirmed spend sent as confirmed_cents", () => {
  const data = decodeAdminStatus({ spend: { confirmed_cents: 1111 } });
  expect(data.spend.confirmedCents).toBe(1111);
});
