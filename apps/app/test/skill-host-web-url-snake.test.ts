import { expect, it } from "vitest";
import { decodeSkillHosts } from "../src/web/types.ts";

it("reads a skill host web URL sent as web_url", () => {
  const data = decodeSkillHosts({ hosts: [{ id: "claude", web_url: "https://x/connect" }] });
  expect(data.hosts[0]?.webUrl).toBe("https://x/connect");
});
