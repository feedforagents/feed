// @vitest-environment happy-dom
// spec/app/navigation.md, "Route navigation respects public visibility, mode hiding, and auth gates"
import { expect, it } from "vitest";
import { parseLocation } from "../src/web/routes.ts";

it("the moderation settings alias canonicalizes to the privacy tab, keeping other params", () => {
  const parsed = parseLocation("/settings", "?tab=moderation&from=nav");
  expect(parsed.route).toBe("Settings");
  expect(parsed.settingsTab).toBe("privacy");
  expect(parsed.canonicalPath).toBe("/settings?tab=privacy&from=nav");
  expect(parsed.replaceCanonical).toBe(true);
  const direct = parseLocation("/settings", "?tab=privacy");
  expect(direct.canonicalPath).toBe("/settings?tab=privacy");
  expect(direct.replaceCanonical).toBe(false);
});
