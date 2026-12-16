import fs from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { expect, it } from "vitest";
import { onPath } from "../../run.ts";

it("an empty PATH entry names the current directory, as the shell reads it", () => {
  const dir = fs.mkdtempSync(path.join(tmpdir(), "feed-on-path-"));
  const name = process.platform === "win32" ? "feed-r2136-tool.exe" : "feed-r2136-tool";
  const cwd = process.cwd();
  const savedPath = process.env.PATH;
  try {
    fs.writeFileSync(path.join(dir, name), "#!/bin/sh\n", { mode: 0o755 });
    process.chdir(dir);
    process.env.PATH = `${path.delimiter}${path.join(dir, "nowhere")}`;
    expect(onPath("feed-r2136-tool")).toBe(path.join(fs.realpathSync(dir), name));
    delete process.env.PATH;
    expect(onPath("feed-r2136-tool")).toBeUndefined();
  } finally {
    process.chdir(cwd);
    if (savedPath === undefined) delete process.env.PATH;
    else process.env.PATH = savedPath;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
