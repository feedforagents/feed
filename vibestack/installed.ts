import { AsyncLocalStorage } from "node:async_hooks";
import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { findBin, formatStamp, stamp, tryLock, writeWhole } from "./run.ts";

export class InstallationChanged extends Error {
  constructor() { super("a tool installation changed during this check; run the check again"); }
}

/**
 * What was said of installed files, remembered across processes while each is unchanged: the same device, inode, size,
 * and modification and change times, which a copy or an archive cannot set back. An unchanged toolchain is not read again.
 */
export const LASTING = path.join(process.env.XDG_CACHE_HOME || path.join(os.homedir(), ".cache"), "vibestack", "toolchain.json");
const MAX_TOOLCHAIN_ENTRIES = 4096;
const programsPrefix = path.join(path.dirname(LASTING), "programs") + path.sep;
interface Known { files: string[]; stamp: string; value: string; at?: number }
type Said = Record<string, Known>;
const isKnown = (k: unknown): k is Known => typeof k === "object" && k !== null
  && "files" in k && Array.isArray(k.files) && k.files.every((f) => typeof f === "string")
  && "stamp" in k && typeof k.stamp === "string" && "value" in k && typeof k.value === "string"
  && (!("at" in k) || k.at === undefined || (typeof k.at === "number" && Number.isFinite(k.at)));
let said: Said | undefined;
const learned: Said = {};
const touched = new Set<string>();
let exitHooked = false;
let needsCompact = false;
const readSaid = (inspect = false): Said => {
  try {
    const parsed: unknown = JSON.parse(fs.readFileSync(LASTING, "utf8"));
    if (typeof parsed !== "object" || parsed === null) return {};
    const valid = Object.entries(parsed).filter(([, k]) => isKnown(k));
    if (inspect && (valid.length > MAX_TOOLCHAIN_ENTRIES || valid.some(([, k]) => k.files.length > 8 || (k.files.length > 0 && k.files[0].startsWith(programsPrefix))))) {
      needsCompact = true;
    }
    return Object.fromEntries(valid);
  } catch {
    return {};
  }
};
const STALE_TMP_MS = 60 * 60 * 1000;
const pruneStaleLastingTemps = (now: number) => {
  const dir = path.dirname(LASTING);
  const prefix = `${path.basename(LASTING)}.`;
  try {
    for (const name of fs.readdirSync(dir)) {
      if (!name.startsWith(prefix) || (!name.endsWith(".tmp") && !name.endsWith(".stale"))) continue;
      const full = path.join(dir, name);
      const stat = fs.lstatSync(full, { throwIfNoEntry: false });
      if (stat && now - stat.mtimeMs > STALE_TMP_MS) fs.rmSync(full, { force: true });
    }
  } catch { /* optional cleanup */ }
};
const keepSaid = () => {
  if (!Object.keys(learned).length && !needsCompact) return true;
  let release: (() => void) | number | undefined;
  try {
    fs.mkdirSync(path.dirname(LASTING), { recursive: true });
    release = tryLock(`${LASTING}.lock`);
    if (typeof release === "number") return false;
    const now = Date.now();
    let merged = Object.entries({ ...readSaid(), ...learned })
      .filter(([, k]) => !k.files.length || !k.files[0].startsWith(programsPrefix))
      .map(([key, k]): [string, Known] => [key, touched.has(key) ? { ...k, at: now } : k]);
    if (merged.length > MAX_TOOLCHAIN_ENTRIES) {
      merged = merged.filter(([, k]) => !k.files.length || fs.existsSync(k.files[0]));
    }
    const pinned = merged.filter(([key]) => touched.has(key));
    const others = merged.filter(([key]) => !touched.has(key)).sort(([, a], [, b]) => (b.at ?? 0) - (a.at ?? 0));
    const retained = [...pinned, ...others.slice(0, Math.max(0, MAX_TOOLCHAIN_ENTRIES - pinned.length))];
    writeWhole(LASTING, JSON.stringify(Object.fromEntries(retained)));
    pruneStaleLastingTemps(now);
    needsCompact = false;
    return true;
  } catch {
    return false;
  } finally {
    if (typeof release === "function") release();
  }
};
const hookExit = () => { if (!exitHooked) { exitHooked = true; process.once("exit", keepSaid); } };
export function lasting(key: string, files: string[], now = stamp(files)) {
  if (!said) {
    said = readSaid(true);
    if (needsCompact) hookExit();
  }
  const known = said[key];
  const hit = known?.stamp === now;
  if (hit) {
    known.at = Date.now();
    touched.add(key);
  }
  return {
    value: hit ? known.value : undefined,
    keep: (value: string) => {
      hookExit();
      touched.add(key);
      said![key] = learned[key] = { files, stamp: now, value, at: Date.now() };
      return value;
    },
  };
}

function lastingFile(prefix: string, read: (bytes: Buffer) => string | undefined) {
  const known = new Map<string, { at: string; value: string | undefined }>();
  return (file: string, knownStamp?: string): string | undefined => {
    const at = knownStamp ?? stamp([file]);
    const old = known.get(file);
    if (old?.at === at) return old.value;
    const { value, keep } = lasting(`${prefix} ${file}`, [file], at);
    const resolved = value ?? read(fs.readFileSync(file));
    if (value === undefined && resolved !== undefined) keep(resolved);
    known.set(file, { at, value: resolved });
    return resolved;
  };
}

const digestFile = lastingFile("sha256", (bytes) => createHash("sha256").update(bytes).digest("hex"));

/** The executable's bytes, independent of the directory its installation lives in. */
export const executableDigest = (file: string, knownStamp?: string): string => digestFile(file, knownStamp)!;

export function packageLocation(name: string, from: string, exists: (file: string) => boolean = fs.existsSync): string | undefined {
  // A package name is one segment, or a scope and one segment. Anything else
  // (`../..`, `a/b/c`, an absolute path) would join outside node_modules and
  // name some other directory that happens to hold a package.json.
  if (!/^(?:@[^/\\]+\/)?[^/\\]+$/.test(name) || name.split("/").some((segment) => segment === "." || segment === "..")) return undefined;
  for (let dir = from; ; dir = path.dirname(dir)) {
    const candidate = path.join(dir, "node_modules", name);
    if (path.basename(dir) !== "node_modules" && exists(path.join(candidate, "package.json"))) {
      exists(candidate);
      return fs.realpathSync(candidate);
    }
    if (dir === path.dirname(dir)) return undefined;
  }
}

export function packageRoots(exe: string, name: string, exists: (file: string) => boolean = fs.existsSync) {
  const loaded = packageLocation(name, import.meta.dirname, exists);
  return [packageLocation(name, path.resolve(exe, "../../.."), exists) ?? loaded, loaded] as const;
}

const evaluatorVersion = lastingFile("quint-eval-ver", (bytes) => bytes.toString("utf8").match(/QUINT_EVALUATOR_VERSION\s*=\s*['"]([^'"]+)['"]/)?.[1]);

function readEvaluator(root: string, observed?: string[]): string | undefined {
  const exe = findBin("quint", root);
  if (!exe) return undefined;
  const roots = new Set(packageRoots(exe, "@informalsystems/quint"));
  const home = process.env.QUINT_HOME ?? path.join(os.homedir(), ".quint");
  if (!path.isAbsolute(home)) return undefined;
  const binary = process.platform === "win32" ? "quint_evaluator.exe" : "quint_evaluator";
  const digests = new Set<string>();
  for (const location of roots) {
    if (!location) return undefined;
    try {
      const manager = path.join(location, "dist/src/rust/binaryManager.js");
      const version = evaluatorVersion(manager);
      if (!version) return undefined;
      const file = path.join(home, `rust-evaluator-${version}`, binary);
      fs.accessSync(file, fs.constants.X_OK);
      const stat = fs.statSync(file, { bigint: true });
      if (!stat.isFile()) return undefined;
      const at = formatStamp(stat);
      if (observed) {
        const directory = path.dirname(file);
        const homeStat = fs.lstatSync(home, { bigint: true });
        observed.push(exe, manager, stamp([manager]), file, fs.realpathSync(file), at,
          `${homeStat.dev}:${homeStat.ino}:${homeStat.isSymbolicLink() ? "l" : "d"}`, fs.realpathSync(home),
          formatStamp(fs.lstatSync(directory, { bigint: true })), stamp([directory]));
      }
      digests.add(executableDigest(file, at));
    } catch { return undefined; }
  }
  return [...digests].join(" ");
}

export interface CheckMemo {
  evaluators: Map<string, Evaluator>;
  packageManagers: Map<string, { name: string; lock?: string }>;
  gitIgnored: Map<string, Set<string>>;
  testInputs: Map<string, string | undefined>;
}

const checkMemoStore = new AsyncLocalStorage<CheckMemo>();

export function withCheckMemo<T>(run: () => T): T {
  const memo: CheckMemo = {
    evaluators: new Map(),
    packageManagers: new Map(),
    gitIgnored: new Map(),
    testInputs: new Map(),
  };
  return checkMemoStore.run(memo, run);
}

export const currentCheckMemo = (): CheckMemo | undefined => checkMemoStore.getStore();

export function invalidateCheckInputs() {
  const memo = checkMemoStore.getStore();
  if (!memo) return;
  memo.gitIgnored.clear();
  memo.testInputs.clear();
  memo.packageManagers.clear();
}

export function checkEvaluator(root: string): Evaluator | undefined {
  const memo = checkMemoStore.getStore();
  const known = memo?.evaluators.get(root);
  if (known) return known;
  const evaluator = installedEvaluator(root);
  if (evaluator) memo?.evaluators.set(root, evaluator);
  return evaluator;
}

export const evaluatorIdentity = (root: string) => {
  const memo = checkMemoStore.getStore();
  if (memo) return checkEvaluator(root)?.id;
  return readEvaluator(root);
};

export interface Evaluator { id: string; unchanged: () => boolean }

export function installedEvaluator(root: string): Evaluator | undefined {
  const observed: string[] = [];
  const id = readEvaluator(root, observed);
  return id ? { id, unchanged: () => {
    const current: string[] = [];
    return readEvaluator(root, current) === id && current.length === observed.length && current.every((value, i) => value === observed[i]);
  } } : undefined;
}
