// spec/mcp/skill.md, "Story: Generate, verify, and serve Feed's canonical skill and one-click host launchers"
import { expect, it } from "vitest";
import { decodeSkillHosts } from "../src/web/types.ts";

it("reads skill host id with trailing punctuation as the bare value", () => {
  const payload = decodeSkillHosts({ hosts: [{ id: "chatgpt!", launchKind: "deep_link" }] });
  expect(payload.hosts).toHaveLength(1);
  expect(payload.hosts[0]?.launcher.id).toBe("HostChatGPT");
  const unknown = decodeSkillHosts({ hosts: [{ id: "chatgpt2", launchKind: "deep_link" }] });
  expect(unknown.hosts).toHaveLength(decodeSkillHosts({ hosts: [] }).hosts.length);
  expect(unknown.hosts.every((host) => host.resolvedLaunchKind === host.launcher.launchKind)).toBe(true);
});

it("reads skill host id with trailing punctuation as the bare value (leading space)", () => {
  const payload = decodeSkillHosts({ hosts: [{ id: " chatgpt!", launchKind: "deep_link" }] });
  expect(payload.hosts).toHaveLength(1);
  expect(payload.hosts[0]?.launcher.id).toBe("HostChatGPT");
  const unknown = decodeSkillHosts({ hosts: [{ id: "chatgpt2", launchKind: "deep_link" }] });
  expect(unknown.hosts).toHaveLength(decodeSkillHosts({ hosts: [] }).hosts.length);
  expect(unknown.hosts.every((host) => host.resolvedLaunchKind === host.launcher.launchKind)).toBe(true);
});
