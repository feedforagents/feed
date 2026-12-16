import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, expect, it } from "vitest";
import { agentFiles } from "../agent.ts";

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "vsr-agent-"));
afterAll(() => fs.rmSync(dir, { recursive: true, force: true }));

it("lists only the agent's own files, without tests, declarations, or directories", () => {
  for (const name of ["box.ts", "box.test.ts", "helper.js", "helper.test.js", "bootstrap.sh", "shim.sh", "types.d.ts"]) {
    fs.writeFileSync(path.join(dir, name), "x");
  }
  fs.mkdirSync(path.join(dir, "nested.ts"));
  expect(agentFiles(dir)).toEqual(["bootstrap.sh", "box.ts", "helper.js"].map((name) => path.join(dir, name)));
});
