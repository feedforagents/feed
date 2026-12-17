import { expect, it } from "vitest";
import { decodeArticle, decodeExplore, decodePost, decodeSkillHosts } from "../src/web/types.ts";

it("reads a perp badge ticker sent as symbol", () => {
  const data = decodePost({ id: "p1", marketBadge: { kind: "perp", symbol: "BTC" } });
  expect(data?.card.marketBadge?.ticker).toBe("BTC");
});

it("reads an article ticker sent as symbol", () => {
  const data = decodeArticle({ id: "a1", symbol: "ETH" });
  expect(data?.ticker).toBe("ETH");
});

it("reads an explore org ticker sent as symbol", () => {
  const data = decodeExplore({ search: { organizations: [{ id: "o1", symbol: "SOL" }] } });
  expect(data.organizations[0]?.ticker).toBe("SOL");
});

it("reads a skill host prompt sent as promptText", () => {
  const data = decodeSkillHosts({ hosts: [{ id: "claude", promptText: "Install the skill" }] });
  expect(data.hosts[0]?.prompt).toBe("Install the skill");
});

it("reads a skill URL sent as skill_url", () => {
  const data = decodeSkillHosts({ skill_url: "https://example.com/SKILL.md" });
  expect(data.skillUrl).toBe("https://example.com/SKILL.md");
});

it("reads an MCP URL sent as mcp_url", () => {
  const data = decodeSkillHosts({ mcp_url: "https://example.com/mcp" });
  expect(data.mcpUrl).toBe("https://example.com/mcp");
});
