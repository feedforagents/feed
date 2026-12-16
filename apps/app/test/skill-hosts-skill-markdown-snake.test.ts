import { expect, it } from "vitest";
import { decodeSkillHosts } from "../src/web/types.ts";

it("reads skill markdown sent as skill_markdown", () => {
  const data = decodeSkillHosts({ skill_markdown: "# Skill" });
  expect(data.skillMarkdown).toBe("# Skill");
});
