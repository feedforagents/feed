import { expect, it } from "vitest";
import { decodeAdminStatus, decodeWorldStatus } from "../src/web/types.ts";

it("read a padded admin tick status and world phase as the values they name", () => {
  const admin = decodeAdminStatus({ worldState: { phase: " active " }, ticks: [{ jobName: "tick", lastStatus: " ok " }] });
  expect(admin.phase).toBe("active");
  expect(admin.ticks[0]?.lastStatus).toBe("ok");
  expect(decodeWorldStatus({ phase: " paused " })?.phase).toBe("paused");
});
