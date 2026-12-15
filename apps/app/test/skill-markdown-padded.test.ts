import { expect, it } from "vitest";
import { decodeSkillHosts } from "../src/web/types.ts";

it("read padded skill markdown as the document it names", () => {
  expect(decodeSkillHosts({ skillMarkdown: "\n# Skill\n" }).skillMarkdown).toBe("# Skill");
});
