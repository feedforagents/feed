import { expect, it } from "vitest";
import { decodeSkillHosts } from "../src/web/types.ts";

it("read a skill host launch kind case-insensitively", () => {
  const payload = decodeSkillHosts({
    hosts: [
      { id: "claude", launchKind: "DEEP_LINK" },
      { id: "chatgpt", launchKind: "paste_prompt_only" },
      { id: "gemini", launchKind: "CLI_OR_SCHEME" },
    ],
  });
  expect(payload.hosts.map((h) => h.launcher.launchKind)).toEqual([
    "PromptDeepLink",
    "PastePromptOnly",
    "CliOrSchemeInstall",
  ]);
});
