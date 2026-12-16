import { expect, it } from "vitest";
import { decodeSkillHosts } from "../src/web/types.ts";

it("a copy-prompt fallback skill host does not carry a web launch URL", () => {
  const data = decodeSkillHosts({ hosts: [{ id: "claude", launchKind: "CopyPromptFallback", webUrl: "https://x" }] });
  expect(data.hosts[0]?.webUrl).toBeNull();
});
