import { expect, it } from "vitest";
import { esmEntryFromExports } from "../src/preview.ts";

it('an exports fallback array names its first entry, not nothing (spec/index.md, "Story: Preview the app")', () => {
  expect(esmEntryFromExports(["./dist/index.js", "./fallback.js"])).toBe("./dist/index.js");
  expect(esmEntryFromExports({ ".": [{ import: "./dist/index.mjs" }, "./fallback.js"] })).toBe("./dist/index.mjs");
  expect(esmEntryFromExports({ import: ["./dist/index.mjs"] })).toBe("./dist/index.mjs");
  expect(esmEntryFromExports([])).toBeUndefined();
  expect(esmEntryFromExports({ ".": "./dist/index.js" })).toBe("./dist/index.js");
});
