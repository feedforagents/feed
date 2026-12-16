import path from "node:path";
import { expect, it } from "vitest";
import { isWorkspaceChromium } from "../../chromium.ts";

it("a workspace directory whose name starts with two dots is still inside the workspace", () => {
  const workspace = path.join(path.sep, "ws");
  expect(isWorkspaceChromium(workspace, path.join(workspace, "..foo", "chromium.ts"))).toBe(true);
  expect(isWorkspaceChromium(workspace, path.join(workspace, "vibestack", "chromium.ts"))).toBe(true);
  expect(isWorkspaceChromium(workspace, path.join(path.sep, "ws2", "chromium.ts"))).toBe(false);
  expect(isWorkspaceChromium(workspace, path.join(path.sep, "etc", "chromium.ts"))).toBe(false);
});
