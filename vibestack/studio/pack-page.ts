import fs from "node:fs";
import path from "node:path";
import { writeWhole } from "../util.ts";

const manifest = (page: string) => page + ".files.json";

function publicFiles(root: string, ancestors: ReadonlySet<string> = new Set()): string[] {
  let real: string;
  try {
    real = fs.realpathSync(root);
  } catch {
    return [];
  }
  // A symlink back to an ancestor (or to itself) would otherwise recurse until
  // the OS refuses with ELOOP, crashing the build over a public directory the
  // bundler copies only the readable files from. A dangling symlink likewise
  // names no copied file, so it is skipped rather than throwing ENOENT.
  if (ancestors.has(real)) return [];
  const seen = new Set(ancestors).add(real);
  return fs.readdirSync(root).flatMap((name) => {
    const file = path.join(root, name);
    let stat: fs.Stats;
    try {
      stat = fs.statSync(file);
    } catch {
      return [];
    }
    return stat.isDirectory() ? publicFiles(file, seen).map((child) => name + "/" + child) : [name];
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
