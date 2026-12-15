import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { recordPageFiles } from "../pack-page.ts";

describe("recordPageFiles", () => {
  it("skips a public symlink loop and a dangling symlink instead of crashing", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "pack-page-"));
    try {
      const page = path.join(dir, "page");
      const publicDir = path.join(dir, "public");
      fs.mkdirSync(page);
      fs.mkdirSync(publicDir);
      fs.writeFileSync(path.join(publicDir, "index.html"), "<html></html>");
      fs.symlinkSync(publicDir, path.join(publicDir, "loop"));
      fs.symlinkSync(path.join(publicDir, "gone"), path.join(publicDir, "dangling"));
      recordPageFiles(page, ["index.html"], publicDir);
      expect(JSON.parse(fs.readFileSync(page + ".files.json", "utf8"))).toEqual(["index.html"]);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
});
