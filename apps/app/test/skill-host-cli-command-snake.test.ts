import { expect, it } from "vitest";
import { decodeSkillHosts } from "../src/web/types.ts";

it("reads a skill host CLI command sent as cli_command", () => {
  const data = decodeSkillHosts({ hosts: [{ id: "claude", cli_command: "feed connect" }] });
  expect(data.hosts[0]?.cliCommand).toBe("feed connect");
});
