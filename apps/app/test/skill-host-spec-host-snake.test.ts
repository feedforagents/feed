import { expect, it } from "vitest";
import { decodeSkillHosts } from "../src/web/types.ts";

it("reads a skill host spec host sent as spec_host", () => {
  const data = decodeSkillHosts({ hosts: [{ spec_host: "claude" }] });
  expect(data.hosts[0]?.launcher.id).toBe("HostClaude");
});
