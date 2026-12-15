import { expect, it } from "vitest";
import { decodeSkillHosts } from "../src/web/types.ts";

it("read a padded skill host id as the host it names", () => {
  const payload = decodeSkillHosts({ hosts: [{ id: " claude ", launchKind: "deep_link" }] });
  expect(payload.hosts).toHaveLength(1);
  expect(payload.hosts[0]?.launcher.id).toBe("HostClaude");
});
