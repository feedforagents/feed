import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { expect, it } from "vitest";
import { unlinkWorktreeHook } from "../../skill-links.ts";

it("a hooks directory inside the git directory whose name starts with two dots is still inside it", () => {
  const project = fs.mkdtempSync(path.join(tmpdir(), "feed-hook-place-"));
  try {
    execFileSync("git", ["init", "-q"], { cwd: project });
    execFileSync("git", ["config", "core.hooksPath", ".git/..hooks"], { cwd: project });
    const hooks = path.join(project, ".git", "..hooks");
    fs.mkdirSync(hooks, { recursive: true });
    const script = path.join(hooks, "post-checkout");
    fs.writeFileSync(script, "#!/bin/sh\n# vibestack-worktrees-hook\n");
    fs.writeFileSync(path.join(project, ".git", "vibestack-hook"), "#!/bin/sh\n");
    unlinkWorktreeHook(project, () => {});
    expect(fs.existsSync(script)).toBe(false);
  } finally {
    fs.rmSync(project, { recursive: true, force: true });
  }
});
