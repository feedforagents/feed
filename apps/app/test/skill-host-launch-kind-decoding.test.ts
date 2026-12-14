// spec/mcp/skill.md, "Story: Generate, verify, and serve Feed's canonical skill and one-click host launchers"
import { expect, it } from "vitest";
import { decodeSkillHosts } from "../src/web/types.ts";

it("reads skill host launch kind with trailing punctuation as the bare value", () => {
  const deep = decodeSkillHosts({ hosts: [{ id: "chatgpt", launchKind: "deep_link!" }] });
  expect(deep.hosts[0]?.launcher.launchKind).toBe("PromptDeepLink");
  const cli = decodeSkillHosts({ hosts: [{ id: "claude", launchKind: "CliOrSchemeInstall!" }] });
  expect(cli.hosts[0]?.launcher.launchKind).toBe("CliOrSchemeInstall");
  const fallback = decodeSkillHosts({ hosts: [{ id: "chatgpt", launchKind: "deep_link2" }] });
  expect(fallback.hosts[0]?.launcher.launchKind).toBe("CopyPromptFallback");
});

it("reads skill host launch kind with trailing punctuation as the bare value (leading space)", () => {
  const deep = decodeSkillHosts({ hosts: [{ id: "chatgpt", launchKind: " deep_link!" }] });
  expect(deep.hosts[0]?.launcher.launchKind).toBe("PromptDeepLink");
  const cli = decodeSkillHosts({ hosts: [{ id: "claude", launchKind: " CliOrSchemeInstall!" }] });
  expect(cli.hosts[0]?.launcher.launchKind).toBe("CliOrSchemeInstall");
  const fallback = decodeSkillHosts({ hosts: [{ id: "chatgpt", launchKind: "deep_link2" }] });
  expect(fallback.hosts[0]?.launcher.launchKind).toBe("CopyPromptFallback");
});
