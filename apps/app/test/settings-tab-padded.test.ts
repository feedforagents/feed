import { expect, it } from "vitest";
import { parseLocation } from "../src/web/routes.ts";

it("read a padded settings tab query param as the tab it names", () => {
  expect(parseLocation("/settings", "?tab=%20privacy%20").settingsTab).toBe("privacy");
  expect(parseLocation("/settings", "?tab=agent").settingsTab).toBe("agent");
});
