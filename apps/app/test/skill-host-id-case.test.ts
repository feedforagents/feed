import { expect, it } from "vitest";
import { decodeSkillHosts } from "../src/web/types.ts";

it("read a skill host id case-insensitively", () => {
  const payload = decodeSkillHosts({
    hosts: [
      { id: "HOSTCLAUDE" },
      { id: "host_chatgpt" },
      { id: " Host-Gemini " },
    ],
  });
  expect(payload.hosts.map((h) => h.launcher.id)).toEqual(["HostClaude", "HostChatGPT", "HostGemini"]);
});
