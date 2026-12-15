import { expect, it } from "vitest";
import { decodeAdminStatus } from "../src/web/types.ts";

it("a tick job or held market sent twice reads once in admin status", () => {
  const data = decodeAdminStatus({
    ticks: [
      { jobName: "world-tick", lastStatus: "ok" },
      { jobName: "world-tick", lastStatus: "ok" },
      { jobName: "market-tick", lastStatus: "ok" },
    ],
    manualHolds: [
      { id: "h1", question: "Held?" },
      { id: "h1", question: "Held again?" },
      { id: "h2", question: "Other?" },
    ],
  });
  expect(data.ticks.map((t) => t.jobName)).toEqual(["world-tick", "market-tick"]);
  expect(data.manualHolds.map((h) => h.id)).toEqual(["h1", "h2"]);
  expect(data.manualHolds[0]?.question).toBe("Held?");
});
