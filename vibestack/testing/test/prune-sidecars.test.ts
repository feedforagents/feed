import fs from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { expect, it } from "vitest";
import { pruneSidecars } from "../../util.ts";

it("a sidecar mirror directory whose name starts with two dots is still inside the sidecar directory", () => {
  const dir = fs.mkdtempSync(path.join(tmpdir(), "feed-prune-sidecars-"));
  try {
    fs.mkdirSync(path.join(dir, "sidecars", "..foo"), { recursive: true });
    fs.writeFileSync(path.join(dir, "tsconfig.json"), JSON.stringify({
      vibe: { sidecarDir: "sidecars" },
      compilerOptions: { rootDirs: ["sidecars/..foo"] },
    }));
    fs.writeFileSync(path.join(dir, "sidecars", "..foo", "stale.d.ts"), "export {};\n");
    fs.writeFileSync(path.join(dir, "sidecars", "..foo", "notes.txt"), "keep\n");
    pruneSidecars(dir);
    expect(fs.existsSync(path.join(dir, "sidecars", "..foo", "stale.d.ts"))).toBe(false);
    expect(fs.existsSync(path.join(dir, "sidecars", "..foo", "notes.txt"))).toBe(true);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
