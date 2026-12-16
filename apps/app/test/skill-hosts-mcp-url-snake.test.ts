import { expect, it } from "vitest";
import { decodeSkillHosts } from "../src/web/types.ts";

it("reads an MCP URL sent as mcp_url", () => {
  const data = decodeSkillHosts({ mcp_url: "https://x/mcp" });
  expect(data.mcpUrl).toBe("https://x/mcp");
});
