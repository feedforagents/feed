import { expect, it } from "vitest";
import { decodeSkillHosts } from "../src/web/types.ts";

it("read a padded skill prompt and CLI command as the text they name", () => {
  const payload = decodeSkillHosts({ hosts: [{ id: "cursor", prompt: " do it ", cliCommand: " feed go " }] });
  expect(payload.hosts[0]?.prompt).toBe("do it");
  expect(payload.hosts[0]?.cliCommand).toBe("feed go");
});
