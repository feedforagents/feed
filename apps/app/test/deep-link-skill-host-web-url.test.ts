import { expect, it } from "vitest";
import { decodeSkillHosts } from "../src/web/types.ts";

it("a deep-link skill host does not carry a web launch URL", () => {
  const data = decodeSkillHosts({ hosts: [{ id: "claude", launchKind: "PromptDeepLink", webUrl: "https://example.com" }] });
  expect(data.hosts[0]?.webUrl).toBeNull();
});
