import { expect, it } from "vitest";
import { decodeSkillHosts } from "../src/web/types.ts";

it("reads a skill host launch kind sent as launch_kind", () => {
  const data = decodeSkillHosts({ hosts: [{ id: "claude", launch_kind: "deep_link" }] });
  expect(data.hosts[0]?.launcher.launchKind).toBe("PromptDeepLink");
});
