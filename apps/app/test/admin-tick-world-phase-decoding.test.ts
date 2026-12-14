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

it("reads admin tick status and world phase with trailing punctuation as the bare values (trailing underscore)", () => {
  const admin = decodeAdminStatus({ phase: "active_", ticks: [{ jobName: "npc-tick", lastStatus: "ok_" }] });
  expect(admin.phase).toBe("active");
  expect(admin.ticks[0]?.lastStatus).toBe("ok");
  expect(decodeWorldStatus({ phase: "active_" })?.phase).toBe("active");
  const fallback = decodeAdminStatus({ ticks: [{ jobName: "npc-tick", lastStatus: "ok2" }] });
  expect(fallback.ticks[0]?.lastStatus).toBe("ok2");
});

it("keeps activeA distinct from active and reads OK! as ok", () => {
  expect(decodeAdminStatus({ phase: "activeA", ticks: [{ jobName: "npc-tick", lastStatus: "OK!" }] }).phase).not.toBe("active");
  expect(decodeAdminStatus({ ticks: [{ jobName: "npc-tick", lastStatus: "OK!" }] }).ticks[0]?.lastStatus).toBe("ok");
});
