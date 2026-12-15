import { expect, it } from "vitest";
import { decodeSkillHosts } from "../src/web/types.ts";

it("read a padded skill host label and notes as the values they name", () => {
  const payload = decodeSkillHosts({ hosts: [{ id: "claude", label: " Claude ", notes: " note " }] });
  expect(payload.hosts[0]?.launcher.label).toBe("Claude");
  expect(payload.hosts[0]?.notes).toBe("note");
});
