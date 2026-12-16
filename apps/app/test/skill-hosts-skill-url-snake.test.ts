import { expect, it } from "vitest";
import { decodeSkillHosts } from "../src/web/types.ts";

it("reads a skill URL sent as skill_url", () => {
  const data = decodeSkillHosts({ skill_url: "https://x/SKILL.md" });
  expect(data.skillUrl).toBe("https://x/SKILL.md");
});
