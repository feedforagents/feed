import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, expect, it } from "vitest";
import { mutateProtoNotes } from "../src/prototypes.ts";

const roots: string[] = [];
afterEach(() => {
  for (const root of roots.splice(0)) fs.rmSync(root, { recursive: true, force: true });
});

it("a prototype note id too large to count does not name the next note", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "vs-proto-note-id-"));
  roots.push(root);
  fs.mkdirSync(path.join(root, "prototype"));
  fs.writeFileSync(path.join(root, "prototype", "index.html"), "<title>Home</title>\n");
  const huge = `n${"9".repeat(400)}`;
  fs.writeFileSync(path.join(root, "prototype", ".notes.json"),
    JSON.stringify({ v: 1, notes: [{ id: huge, file: "index.html", xy: [1, 2], note: "old" }] }));
  const added = mutateProtoNotes(root, { op: "add", file: "index.html", xy: [3, 4], note: "new" }, 0);
  expect(added.id).toBe("n1");
  const again = mutateProtoNotes(root, { op: "add", file: "index.html", xy: [5, 6], note: "newer" }, 0);
  expect(again.id).toBe("n2");
  expect(again.snapshot.notes.map((note) => note.id)).toEqual([huge, "n1", "n2"]);
});
