import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { withLock } from "../lock.ts";

const tempLock = (pid?: string) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "vibestack-lock-"));
  const lock = path.join(dir, "lock");
  fs.mkdirSync(lock);
  if (pid !== undefined) fs.writeFileSync(path.join(lock, "pid"), pid);
  return lock;
};

describe("withLock", () => {
  it("does not break a fresh lock whose pid file names no holder, only a stale one", async () => {
    for (const pid of ["", "garbage", "0", "-1"]) {
      const lock = tempLock(pid);
      const started = Date.now();
      await withLock(lock, () => undefined, 300);
      expect(Date.now() - started, JSON.stringify(pid)).toBeGreaterThanOrEqual(250);
    }
  });

  it("waits out a lock it cannot read instead of spinning on it", async () => {
    const lock = tempLock();
    const started = Date.now();
    const waiting = withLock(lock, () => "ran", 300);
    setTimeout(() => fs.rmSync(lock, { recursive: true, force: true }), 120);
    await expect(waiting).resolves.toBe("ran");
    expect(Date.now() - started).toBeGreaterThanOrEqual(100);
  });
});
