import { expect, it } from "vitest";
import { decodeSkillHosts } from "../src/web/types.ts";

it("a deep-link skill host does not carry a CLI command", () => {
  const data = decodeSkillHosts({ hosts: [{ id: "claude", launchKind: "deep_link", cliCommand: "claude run", href: "https://example.com" }] });
  expect(data.hosts[0]?.cliCommand).toBeNull();
});
