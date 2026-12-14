import { expect, it } from "vitest";
import { decodeSkillHosts } from "../src/web/types.ts";

it("a skill host sent twice reads as one launcher", () => {
  const payload = decodeSkillHosts({
    hosts: [
      { id: "claude", label: "Claude first" },
      { id: "HostClaude", label: "Claude second" },
      { id: "chatgpt" },
    ],
  });
  expect(payload.hosts.map((h) => h.launcher.id)).toEqual(["HostClaude", "HostChatGPT"]);
  expect(payload.hosts[0]?.launcher.label).toBe("Claude first");
});
