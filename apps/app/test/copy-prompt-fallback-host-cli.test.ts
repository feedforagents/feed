import { expect, it } from "vitest";
import { decodeSkillHosts } from "../src/web/types.ts";

it("a copy-prompt fallback skill host does not carry a CLI command", () => {
  const data = decodeSkillHosts({ hosts: [{ id: "claude", launchKind: "CopyPromptFallback", cliCommand: "x" }] });
  expect(data.hosts[0]?.cliCommand).toBeNull();
});
