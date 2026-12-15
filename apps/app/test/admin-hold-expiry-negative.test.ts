import { expect, it } from "vitest";
import { decodeAdminStatus } from "../src/web/types.ts";

it("an admin hold expiry below zero does not read as just now", () => {
  const status = decodeAdminStatus({ manualHolds: [{ id: "m1", expiresAt: -1 }] });
  expect(status.manualHolds[0]?.expiresLabel).toBe("");
});
