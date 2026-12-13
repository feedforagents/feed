// @vitest-environment happy-dom
// spec/app/navigation.md, "Route navigation respects public visibility, mode hiding, and auth gates"
import { expect, it } from "vitest";
import { parseLocation } from "../src/web/routes.ts";

it("settings tab query param is read case-insensitively", () => {
  expect(parseLocation("/settings", "?tab=privacy").settingsTab).toBe("privacy");
  expect(parseLocation("/settings", "?tab=Privacy").settingsTab).toBe("privacy");
  expect(parseLocation("/settings", "?tab=%20ACCOUNT%20").settingsTab).toBe("account");
  expect(parseLocation("/settings", "?tab=Moderation").settingsTab).toBe("privacy");
  expect(parseLocation("/settings", "?tab=bogus").settingsTab).toBeNull();
  expect(parseLocation("/settings", "").settingsTab).toBeNull();
});
