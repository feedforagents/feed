import { expect, it } from "vitest";
import { decodeSkillHosts } from "../src/web/types.ts";

it("a paste-only skill host does not carry a web launch URL", () => {
  const data = decodeSkillHosts({ hosts: [{ id: "claude", launchKind: "PastePromptOnly", webUrl: "https://x" }] });
  expect(data.hosts[0]?.webUrl).toBeNull();
});
