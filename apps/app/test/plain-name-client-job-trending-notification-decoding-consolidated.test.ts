import { expect, it } from "vitest";
import { decodeAdminStatus, decodeAgentGrant, decodeDeviceLookup, decodeNotifications, decodeOAuthConsent, decodeTrendingList } from "../src/web/types.ts";

it("reads an agent grant client name sent as plain name", () => {
  const data = decodeAgentGrant({ grantId: "g1", name: "Claude" });
  expect(data?.clientName).toBe("Claude");
});

it("reads an oauth consent client name sent as plain name", () => {
  const data = decodeOAuthConsent({ clientId: "c1", name: "Claude" });
  expect(data?.clientName).toBe("Claude");
});

it("reads a device lookup client name sent as plain name", () => {
  const data = decodeDeviceLookup({ userCode: "ABCD", name: "Claude" });
  expect(data?.clientName).toBe("Claude");
});

it("reads an admin tick job name sent as plain name", () => {
  const data = decodeAdminStatus({ ticks: [{ name: "world-tick" }] });
  expect(data.ticks[0]?.jobName).toBe("world-tick");
});

it("reads a trending title sent as plain name", () => {
  const data = decodeTrendingList([{ name: "#ai" }]);
  expect(data[0]?.title).toBe("#ai");
});

it("reads a notification title sent as headline", () => {
  const data = decodeNotifications([{ id: "n1", headline: "You were mentioned" }]);
  expect(data.items[0]?.item.title).toBe("You were mentioned");
});
