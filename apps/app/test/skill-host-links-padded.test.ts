import { expect, it } from "vitest";
import { decodeSkillHosts } from "../src/web/types.ts";

it("read padded skill host links and URLs as the bare values", () => {
  const payload = decodeSkillHosts({
    hosts: [{
      id: "claude",
      href: " https://example.com/install ",
      cliCommand: " npx feed ",
      webUrl: " https://example.com ",
    }],
    skillUrl: " https://feed.fun/SKILL.md ",
    mcpUrl: "   ",
  });
  expect(payload.hosts[0]?.launcher.href).toBe("https://example.com/install");
  expect(payload.hosts[0]?.cliCommand).toBe("npx feed");
  expect(payload.hosts[0]?.webUrl).toBe("https://example.com");
  expect(payload.skillUrl).toBe("https://feed.fun/SKILL.md");
  expect(payload.mcpUrl).toBe("https://feed.fun/mcp");
});
