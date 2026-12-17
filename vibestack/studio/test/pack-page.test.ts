import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { expect, onTestFinished, test } from "vitest";
import { copyPage } from "../pack-page.ts";

function fixture(files: string[]) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "pack-page-"));
  onTestFinished(() => fs.rmSync(root, { recursive: true, force: true }));
  const page = path.join(root, "page");
  const destination = path.join(root, "destination");
  fs.mkdirSync(page, { recursive: true });
  fs.mkdirSync(destination, { recursive: true });
  fs.writeFileSync(path.join(page, "index.html"), "new index");
  fs.writeFileSync(`${page}.files.json`, JSON.stringify(files));
  return { page, destination };
}

test("copyPage copies every file the manifest names", () => {
  const { page, destination } = fixture(["index.html", "assets/app.js"]);
  fs.mkdirSync(path.join(page, "assets"));
  fs.writeFileSync(path.join(page, "assets/app.js"), "app");
  copyPage(page, destination);
  expect(fs.readFileSync(path.join(destination, "index.html"), "utf8")).toBe("new index");
  expect(fs.readFileSync(path.join(destination, "assets/app.js"), "utf8")).toBe("app");
});

test("copyPage refuses a manifest naming a missing file before copying anything", () => {
  const { page, destination } = fixture(["index.html", "missing.js"]);
  fs.writeFileSync(path.join(destination, "index.html"), "old index");
  expect(() => copyPage(page, destination)).toThrow();
  expect(fs.readFileSync(path.join(destination, "index.html"), "utf8")).toBe("old index");
});

test("copyPage refuses a manifest naming a directory before copying anything", () => {
  const { page, destination } = fixture(["index.html", "assets"]);
  fs.mkdirSync(path.join(page, "assets"));
  fs.writeFileSync(path.join(destination, "index.html"), "old index");
  expect(() => copyPage(page, destination)).toThrow("not a regular file");
  expect(fs.readFileSync(path.join(destination, "index.html"), "utf8")).toBe("old index");
});
