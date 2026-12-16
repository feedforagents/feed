import { expect, it } from "vitest";
import { decodeSkillHosts } from "../src/web/types.ts";

it("a CLI skill host does not carry a launch link", () => {
  const data = decodeSkillHosts({ hosts: [{ id: "claude", launchKind: "CliOrSchemeInstall", href: "https://x" }] });
  expect(data.hosts[0]?.launcher.href).toBeUndefined();
});
