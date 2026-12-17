import { expect, it } from "vitest";
import { decodeAdminStatus, decodeDeviceLookup, decodeMarketPriceHistory, decodeWorldStatus } from "../src/web/types.ts";

const epoch = Date.now() - 48 * 60 * 60 * 1000;

it("reads a market history point time sent as timeMs", () => {
  const data = decodeMarketPriceHistory([{ priceCents: 50, timeMs: epoch }]);
  expect(data).toHaveLength(1);
  expect(data[0]?.recordedAt).toBe(epoch);
});

it("reads an admin tick last-success time sent as time_ms", () => {
  const data = decodeAdminStatus({ ticks: [{ jobName: "tick", time_ms: epoch }] });
  expect(data.ticks[0]?.lastSuccessLabel).toMatch(/^\d{4}-\d{2}-\d{2}$/u);
});

it("reads an admin hold expiry sent as timeMs", () => {
  const data = decodeAdminStatus({ manualHolds: [{ id: "h1", timeMs: epoch }] });
  expect(data.manualHolds[0]?.expiresLabel).toMatch(/^\d{4}-\d{2}-\d{2}$/u);
});

it("reads a world last-tick time sent as timeMs", () => {
  const data = decodeWorldStatus({ timeMs: epoch });
  expect(data?.lastTickAt).toBe(epoch);
});

it("reads a device lookup expiry sent as time_ms", () => {
  const data = decodeDeviceLookup({ userCode: "u1", time_ms: epoch });
  expect(data?.expiresAt).toBe(epoch);
});
