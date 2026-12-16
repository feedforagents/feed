import { describe, expect, it } from "vitest";
import { wantsBrowserProject } from "../vitest.ts";

describe("wantsBrowserProject", () => {
  it("does not build the browser project when the browser is switched off", () => {
    expect(wantsBrowserProject(["vitest", "run", "--browser=false"])).toBe(false);
    expect(wantsBrowserProject(["vitest", "run", "--browser.enabled=false"])).toBe(false);
    expect(wantsBrowserProject(["vitest", "run", "--browser=false", "--project", "browser"])).toBe(true);
  });

  it("ignores flags after --, which are filename filters", () => {
    expect(wantsBrowserProject(["vitest", "run", "--", "--browser"])).toBe(false);
    expect(wantsBrowserProject(["vitest", "run", "--project", "node", "--", "--project", "browser"])).toBe(false);
  });

  it("reads a project spelled -pbrowser as the browser project", () => {
    expect(wantsBrowserProject(["vitest", "run", "-pbrowser"])).toBe(true);
    expect(wantsBrowserProject(["vitest", "run", "-pnode"])).toBe(false);
  });

  it("keeps the spellings that already worked", () => {
    expect(wantsBrowserProject(["vitest", "run", "--browser"])).toBe(true);
    expect(wantsBrowserProject(["vitest", "run", "--project", "node"])).toBe(false);
    expect(wantsBrowserProject(["vitest", "run", "--project=!browser"])).toBe(false);
    expect(wantsBrowserProject(["node", "script.ts"])).toBe(true);
  });
});
