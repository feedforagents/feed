import { expect, it } from "vitest";
import { decodeAdminStatus } from "../src/web/types.ts";

it("reads admin committed spend sent as committed_cents", () => {
  const data = decodeAdminStatus({ spend: { committed_cents: 4444 } });
  expect(data.spend.committedCents).toBe(4444);
});
