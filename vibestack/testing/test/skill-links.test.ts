import fs from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { linkProjectAgents } from "../../skill-links.ts";

describe("linkProjectAgents", () => {
  it("recognises its own links on a second run given a relative project path", () => {
    const base = fs.mkdtempSync(path.join(tmpdir(), "skill-links-"));
    const previous = process.cwd();
    try {
      fs.mkdirSync(path.join(base, "proj/.agents/skills/foo"), { recursive: true });
      fs.writeFileSync(path.join(base, "proj/.agents/skills/foo/SKILL.md"), "x");
      fs.writeFileSync(path.join(base, "proj/AGENTS.md"), "hi");
      process.chdir(base);
      const first: string[] = [];
      linkProjectAgents("proj", (message) => first.push(message));
      expect(first).toEqual([]);
      const second: string[] = [];
      expect(linkProjectAgents("proj", (message) => second.push(message))).toEqual([]);
      expect(second).toEqual([]);
    } finally {
      process.chdir(previous);
      fs.rmSync(base, { recursive: true, force: true });
    }
  });
});
