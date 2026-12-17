import { expect, it } from "vitest";
import { decodeAdminUsers, decodeMarketTrades, decodeProfileBundle } from "../src/web/types.ts";

const epochMs = Date.now() - 48 * 60 * 60 * 1000;

it("reads a market trade creation time sent as timestampMs", () => {
  const data = decodeMarketTrades([{ id: "t1", timestampMs: epochMs }]);
  expect(data[0]?.timeAgoLabel).toMatch(/^\d{4}-\d{2}-\d{2}$/u);
});

it("reads a profile creation time sent as created_at_ms", () => {
  const data = decodeProfileBundle({ profile: { id: "a1", handle: "ada", created_at_ms: epochMs } }, null);
  expect(data?.createdAtMs).toBe(epochMs);
});

it("reads an admin user creation time sent as epochMs", () => {
  const data = decodeAdminUsers([{ accountId: "a1", handle: "ada", epochMs }]);
  expect(data[0]?.createdAtLabel).toMatch(/^\d{4}-\d{2}-\d{2}$/u);
});
