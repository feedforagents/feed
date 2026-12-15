import { expect, it } from "vitest";
import { decodeSkillHosts } from "../src/web/types.ts";

it("read a padded skill host launch kind as the kind it names", () => {
  expect(decodeSkillHosts({ hosts: [{ id: "claude", launchKind: " deep_link " }] }).hosts[0]?.launcher.launchKind).toBe("PromptDeepLink");
  expect(decodeSkillHosts({ hosts: [{ id: "claude", launchKind: "deep_link" }] }).hosts[0]?.launcher.launchKind).toBe("PromptDeepLink");
});
