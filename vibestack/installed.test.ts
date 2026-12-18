import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { packageLocation } from "./installed.ts";

test("a package name that is a path names no package outside node_modules", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "vibestack-installed-"));
  try {
    const outside = path.join(root, "outside");
    fs.mkdirSync(outside);
    fs.writeFileSync(path.join(outside, "package.json"), "{}");
    const project = path.join(root, "project");
    fs.mkdirSync(path.join(project, "node_modules", "@scope", "pkg"), { recursive: true });
    fs.writeFileSync(path.join(project, "node_modules", "@scope", "pkg", "package.json"), "{}");

    assert.equal(packageLocation("../../outside", project), undefined);
    assert.equal(packageLocation("a/b/c", project), undefined);
    assert.equal(packageLocation("@scope/pkg", project), fs.realpathSync(path.join(project, "node_modules", "@scope", "pkg")));
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
