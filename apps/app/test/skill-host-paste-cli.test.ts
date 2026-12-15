import { expect, it } from "vitest";
import { decodeSkillHosts } from "../src/web/types.ts";

it("a paste-only skill host does not carry a CLI command", () => {
  const data = decodeSkillHosts({ hosts: [{ id: "chatgpt", launchKind: "PastePromptOnly", cliCommand: "npm i x" }] });
  expect(data.hosts[0]?.cliCommand).toBeNull();
});
