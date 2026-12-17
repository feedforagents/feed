import { expect, it } from "vitest";
import { decodeAgentGrant, decodePnlHistory, decodePost } from "../src/web/types.ts";

const epoch = Date.now() - 48 * 60 * 60 * 1000;

it("reads an agent grant connected time sent as dateMs", () => {
  const data = decodeAgentGrant({ grantId: "g1", clientName: "Claude", dateMs: epoch });
  expect(data?.connectedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/u);
});

it("reads an agent grant last-used time sent as date_ms", () => {
  const data = decodeAgentGrant({ grantId: "g1", clientName: "Claude", date_ms: epoch });
  expect(data?.lastUsedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/u);
});

it("reads a badge sparkline point time sent as dateMs", () => {
  const data = decodePost({
    id: "p1",
    marketBadge: { kind: "prediction", sparkline: [{ dateMs: epoch, yesProbability: 0.5 }] },
  });
  expect(data?.card.marketBadge).toMatchObject({ sparkline: [{ time: epoch }] });
});

it("reads a PnL history point time sent as date_ms", () => {
  const data = decodePnlHistory([{ date_ms: epoch, value: 3 }]);
  expect(data).toHaveLength(1);
  expect(data[0]?.time).toBe(epoch);
});
