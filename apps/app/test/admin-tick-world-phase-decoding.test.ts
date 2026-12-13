// spec/engine/worldClock.md, "Story: Advance the world clock without blocking on inference"
import { expect, it } from "vitest";
import { decodeAdminStatus, decodeWorldStatus } from "../src/web/types.ts";

it("reads admin tick status and world phase with trailing punctuation as the bare values", () => {
  const admin = decodeAdminStatus({ phase: "active!", ticks: [{ jobName: "npc-tick", lastStatus: "ok!" }] });
  expect(admin.phase).toBe("active");
  expect(admin.ticks[0]?.lastStatus).toBe("ok");
  expect(decodeWorldStatus({ phase: "active!" })?.phase).toBe("active");
  const fallback = decodeAdminStatus({ ticks: [{ jobName: "npc-tick", lastStatus: "ok2" }] });
  expect(fallback.ticks[0]?.lastStatus).toBe("ok2");
});
