import { expect, it } from "vitest";
import { decodeSkillHosts } from "../src/web/types.ts";

it("reads a skill host resolved launch kind sent as resolved_launch_kind", () => {
  const data = decodeSkillHosts({ hosts: [{ id: "claude", resolved_launch_kind: "deep_link" }] });
  expect(data.hosts[0]?.resolvedLaunchKind).toBe("deep_link");
});
