import fs from "node:fs";
import path from "node:path";
import { writeWhole } from "../util.ts";

const manifest = (page: string) => page + ".files.json";

function publicFiles(root: string): string[] {
  return fs.readdirSync(root).flatMap((name) => {
    const file = path.join(root, name);
    return fs.statSync(file).isDirectory() ? publicFiles(file).map((child) => name + "/" + child) : [name];
  });
}

export function recordPageFiles(page: string, bundle: string[], publicDir: string): void {
  const copied = publicDir && fs.existsSync(publicDir) ? publicFiles(publicDir) : [];
  const files = [...new Set([...bundle, ...copied])].sort();
  writeWhole(manifest(page), JSON.stringify(files));
}

function copyPage(page: string, destination: string): void {
  const files: unknown = JSON.parse(fs.readFileSync(manifest(page), "utf8"));
  const relativeFile = (file: unknown): file is string => typeof file === "string" && !path.win32.parse(file).root
    && !file.includes("\\") && file.split("/").every((part) => part && part !== "." && part !== "..");
  if (!Array.isArray(files) || !files.every(relativeFile) || !files.includes("index.html")) {
    throw new Error("Invalid Studio page build manifest: " + manifest(page));
  }
  const root = fs.realpathSync(page) + path.sep;
  // The manifest is checked against the build directory above; the destination needs the same
  // care. A symlinked directory or file already sitting in the destination would otherwise make
  // copyFileSync write the page build outside it, over whatever the link points at.
  for (const file of files) {
    let dir = destination;
    for (const part of file.split("/").slice(0, -1)) {
      dir = path.join(dir, part);
      if (fs.existsSync(dir) && fs.lstatSync(dir).isSymbolicLink()) {
        throw new Error("Studio page destination directory is a symlink: " + dir);
      }
    }
    const target = path.join(destination, file);
    if (fs.existsSync(target) && fs.lstatSync(target).isSymbolicLink()) {
      throw new Error("Studio page destination file is a symlink: " + target);
    }
  }
  for (const file of files) {
    const source = fs.realpathSync(path.join(page, file));
    if (!source.startsWith(root)) throw new Error("Studio page file escapes its build directory: " + file);
    const target = path.join(destination, file);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.copyFileSync(source, target);
  }
}

if (import.meta.main) {
  const page = path.join(import.meta.dirname, "dist/page");
  copyPage(page, path.resolve(import.meta.dirname, "../../dist/studio/dist/page"));
}
