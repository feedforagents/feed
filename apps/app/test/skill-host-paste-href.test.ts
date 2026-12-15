import { expect, it } from "vitest";
import { decodeSkillHosts } from "../src/web/types.ts";

it("a paste-only skill host does not carry a launch link", () => {
  const data = decodeSkillHosts({ hosts: [{ id: "chatgpt", launchKind: "PastePromptOnly", href: "https://x" }] });
  expect(data.hosts[0]?.launcher.href).toBeUndefined();
});
