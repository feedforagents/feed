import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { MARKER, readMarker } from "../machine.ts";

const root = fs.mkdtempSync(path.join(os.tmpdir(), "vsr-marker-"));
afterAll(() => fs.rmSync(root, { recursive: true, force: true }));

function markerDir(name: string, contents: string): string {
  const dir = path.join(root, name);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, MARKER), contents);
  return dir;
}

describe("readMarker", () => {
  it("reads a whitespace-only marker as no opt-in, like an empty one", () => {
    expect(readMarker({ commonDir: markerDir("blank", "  \n") })).toEqual({});
  });

  it("reads a BOM-led marker", () => {
    expect(readMarker({ commonDir: markerDir("bom", "\uFEFF{\"provider\":\"boat\"}") })).toEqual({ provider: "boat" });
  });
});
