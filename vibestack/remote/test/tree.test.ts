import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { expandInclude, snapshot } from "../tree.ts";
import { writeFiles } from "./files.ts";

const root = fs.mkdtempSync(path.join(os.tmpdir(), "vsr-tree-"));
afterAll(() => fs.rmSync(root, { recursive: true, force: true }));

const git = (cwd: string, ...args: string[]) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", "-c", "protocol.file.allow=always", ...args], { cwd, stdio: "pipe" }).toString().trim();

function repo(name: string, files: Record<string, string>): string {
  const dir = writeFiles(path.join(root, name), files);
  git(dir, "init", "-q");
  git(dir, "add", "-A");
  git(dir, "commit", "-qm", "init");
  return dir;
}

describe("expandInclude", () => {
  const lib = repo("lib", { "index.ts": "", ".gitignore": ".env\n" });
  fs.writeFileSync(path.join(lib, ".env"), "lib");
  const wt = repo("app", {
    ".gitignore": ".env\n.env.*\ngen/\nnode_modules/\ndist/\n",
    "package.json": "{}",
    "packages/a/package.json": "{}",
  });
  const write = (file: string) => {
    fs.mkdirSync(path.dirname(path.join(wt, file)), { recursive: true });
    fs.writeFileSync(path.join(wt, file), file);
  };
  ["pnpm-lock.yaml", ".env", "packages/a/.env", "packages/a/.env.local", "gen/model.ts", "packages/a/gen/deep/out.ts",
    "node_modules/pkg/.env", "packages/a/node_modules/.env", "dist/.env", "nested/.env", "nested/gen/x.ts"].forEach(write);
  git(path.join(wt, "nested"), "init", "-q");
  git(path.join(wt, "nested"), "commit", "-q", "--allow-empty", "-m", "init");
  git(wt, "submodule", "add", "-q", lib, "vendor/lib");
  fs.writeFileSync(path.join(wt, "vendor/lib/.env"), "inside the submodule");
  git(wt, "worktree", "add", "-q", "--detach", "trees/second");
  fs.writeFileSync(path.join(wt, "trees/second/.env"), "another worktree");

  it("finds ignored secrets and outputs at any depth, never inside node_modules, nested repositories, worktrees or submodules", () => {
    expect(expandInclude(wt, ["**/.env", "**/.env.*", "gen/**", "**/gen/**"])).toEqual([
      ".env", "dist/.env", "gen/model.ts", "packages/a/.env", "packages/a/.env.local", "packages/a/gen/deep/out.ts",
    ]);
  });

  it("matches tracked and untracked inputs too, for the box's setup digest, and reads tracked files inside submodules only when asked", () => {
    expect(expandInclude(wt, ["pnpm-lock.yaml", "package.json", "patches/**"])).toEqual(["package.json", "pnpm-lock.yaml"]);
    expect(expandInclude(wt, [])).toEqual([]);
    expect(expandInclude(wt, ["package.json", "vendor/lib/*"])).toEqual(["package.json"]);
    expect(expandInclude(wt, ["package.json", "vendor/lib/*"], { submodules: true })).toEqual(["package.json", "vendor/lib/index.ts"]);
  });

  it("feeds a snapshot that git add -f accepts", async () => {
    const result = await snapshot({ worktree: wt, indexFile: path.join(root, "index") }, { include: ["**/.env"], maxFileBytes: 1 << 20 });
    expect(git(wt, "ls-tree", "-r", "--name-only", result.tree).split("\n").filter((file) => file.endsWith(".env"))).toEqual([
      ".env", "dist/.env", "packages/a/.env",
    ]);
  });

  it("skips an included ignored file over the size cap, as it skips an untracked one, but never a tracked one", async () => {
    const capped = repo("capped", { ".gitignore": ".env\ngen/\n", "gen/tracked.bin": "small" });
    git(capped, "add", "-f", "gen/tracked.bin");
    git(capped, "commit", "-qm", "tracked output");
    fs.writeFileSync(path.join(capped, ".env"), "x".repeat(5000));
    fs.writeFileSync(path.join(capped, "gen/big.bin"), "y".repeat(5000));
    fs.writeFileSync(path.join(capped, "big.bin"), "z".repeat(5000));
    fs.writeFileSync(path.join(capped, "gen/tracked.bin"), "t".repeat(5000));
    const result = await snapshot({ worktree: capped, indexFile: path.join(root, "index-capped") },
      { include: ["**/.env", "gen/**"], maxFileBytes: 1024 });
    expect(result.skipped).toEqual([".env", "big.bin", "gen/big.bin"]);
    expect(git(capped, "ls-tree", "-r", "--name-only", result.tree).split("\n")).toEqual([
      ".gitignore", "gen/tracked.bin",
    ]);
    expect(git(capped, "cat-file", "-s", `${result.tree}:gen/tracked.bin`)).toBe("5000");

    // The same file, sent while it was small, is held once it grows: the private index an earlier
    // snapshot left behind does not make it tracked.
    fs.writeFileSync(path.join(capped, ".env"), "small");
    const sent = await snapshot({ worktree: capped, indexFile: path.join(root, "index-capped") },
      { include: ["**/.env", "gen/**"], maxFileBytes: 1024 });
    expect(git(capped, "ls-tree", "-r", "--name-only", sent.tree).split("\n")).toContain(".env");
    fs.writeFileSync(path.join(capped, ".env"), "x".repeat(5000));
    const held = await snapshot({ worktree: capped, indexFile: path.join(root, "index-capped") },
      { include: ["**/.env", "gen/**"], maxFileBytes: 1024 });
    expect(held.skipped).toContain(".env");
    expect(git(capped, "ls-tree", "-r", "--name-only", held.tree).split("\n")).not.toContain(".env");
  });
});
