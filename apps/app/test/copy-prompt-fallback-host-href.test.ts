import { expect, it } from "vitest";
import { decodeSkillHosts } from "../src/web/types.ts";

it("a copy-prompt fallback skill host does not carry a launch link", () => {
  const data = decodeSkillHosts({ hosts: [{ id: "claude", launchKind: "CopyPromptFallback", href: "https://y" }] });
  expect(data.hosts[0]?.launcher.href).toBeUndefined();
});
