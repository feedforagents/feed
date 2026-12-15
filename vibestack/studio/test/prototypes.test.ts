import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { expect, it } from "vitest";
import { listPrototypes, prototypeStamps } from "../src/prototypes.ts";

it.skipIf(process.getuid?.() === 0)("an unreadable prototype subdirectory does not hide the readable prototypes", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "studio-prototypes-"));
  const locked = path.join(root, "prototype", "locked");
  try {
    fs.mkdirSync(locked, { recursive: true });
    fs.writeFileSync(path.join(root, "prototype", "index.html"), "<title>Home</title>");
    fs.writeFileSync(path.join(locked, "page.html"), "<title>Locked</title>");
    fs.chmodSync(locked, 0o000);

    expect(prototypeStamps(root).filesStamp).not.toBe("invalid");
    expect(listPrototypes(root, 1).files).toEqual([{ file: "index.html", title: "Home", openNotes: 0 }]);
  } finally {
    fs.chmodSync(locked, 0o755);
    fs.rmSync(root, { recursive: true, force: true });
  }
});
