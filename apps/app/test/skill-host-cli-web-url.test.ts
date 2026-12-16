import { expect, it } from "vitest";
import { decodeSkillHosts } from "../src/web/types.ts";

it("a CLI skill host does not carry a web launch URL", () => {
  const data = decodeSkillHosts({ hosts: [{ id: "cursor", launchKind: "CliOrSchemeInstall", webUrl: "https://x" }] });
  expect(data.hosts[0]?.webUrl).toBeNull();
});
