// spec/app/navigation.md, "Route navigation respects public visibility, mode hiding, and auth gates"
import { expect, it } from "vitest";
import { parseLocation } from "../src/web/routes.ts";

it("a padded or capitalized settings tab reads as the tab it names", () => {
  expect(parseLocation("/settings", "?tab=%20Profile%20").settingsTab).toBe("profile");
  expect(parseLocation("/settings", "?tab=ACCOUNT").settingsTab).toBe("account");
  expect(parseLocation("/settings", "?tab=Moderation").settingsTab).toBe("privacy");
  expect(parseLocation("/settings", "?tab=bogus").settingsTab).toBeNull();
});
