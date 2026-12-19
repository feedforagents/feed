import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { packRemote } from "../machine.ts";

const root = fs.mkdtempSync(path.join(os.tmpdir(), "vsr-pack-remote-"));
afterAll(() => fs.rmSync(root, { recursive: true, force: true }));

function homeDir(name: string, cache: unknown): string {
  const dir = path.join(root, name);
  fs.mkdirSync(path.join(dir, ".config", "vibestack"), { recursive: true });
  fs.writeFileSync(path.join(dir, ".config", "vibestack", "turbo-cache.json"), JSON.stringify(cache));
  return dir;
}

describe("packRemote", () => {
  it("is absent when the box token or api url is blank", () => {
    expect(packRemote({}, homeDir("blank-token", { apiUrl: "https://cache.example", boxToken: "  " }))).toBeNull();
    expect(packRemote({}, homeDir("blank-url", { apiUrl: " ", boxToken: "tok" }))).toBeNull();
  });

  it("trims the api url and token it returns", () => {
    expect(packRemote({}, homeDir("padded", { apiUrl: " https://cache.example ", boxToken: " tok " })))
      .toEqual({ apiUrl: "https://cache.example", token: "tok", mode: "rw" });
  });
});
