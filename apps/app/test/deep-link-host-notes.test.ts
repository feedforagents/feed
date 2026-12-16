import { expect, it } from "vitest";
import { decodeSkillHosts } from "../src/web/types.ts";

it("a deep-link skill host does not carry notes", () => {
  const data = decodeSkillHosts({ hosts: [{ id: "claude", launchKind: "PromptDeepLink", notes: "n" }] });
  expect(data.hosts[0]?.notes).toBe("");
});
