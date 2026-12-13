import { expect, test } from "vitest";
import { buildSvgAreaPaths } from "../src/lib/canvas.ts";

test("a NaN coordinate is dropped instead of invalidating the whole path", () => {
  const { linePath, areaPath } = buildSvgAreaPaths(
    [
      { x: 0, y: 10 },
      { x: 50, y: Number.NaN },
      { x: 100, y: 0 },
    ],
    84,
  );
  expect(linePath).toBe("M0.0,10.0 L100.0,0.0");
  expect(areaPath).toBe("M0.0,10.0 L100.0,0.0 L100.0,84 L0.0,84 Z");
});

test("an infinite coordinate is dropped the same way", () => {
  const { linePath } = buildSvgAreaPaths(
    [
      { x: 0, y: 10 },
      { x: Number.POSITIVE_INFINITY, y: 5 },
      { x: 100, y: 0 },
    ],
    84,
  );
  expect(linePath).toBe("M0.0,10.0 L100.0,0.0");
});

test("all-non-finite coords give empty paths, and a non-finite height drops only the area", () => {
  expect(buildSvgAreaPaths([{ x: Number.NaN, y: 1 }], 84)).toEqual({ linePath: "", areaPath: "" });
  expect(
    buildSvgAreaPaths(
      [
        { x: 0, y: 10 },
        { x: 100, y: 0 },
      ],
      Number.NaN,
    ),
  ).toEqual({ linePath: "M0.0,10.0 L100.0,0.0", areaPath: "" });
});

test("finite coords are unchanged", () => {
  expect(
    buildSvgAreaPaths(
      [
        { x: 0, y: 10 },
        { x: 100, y: 0 },
      ],
      84,
    ),
  ).toEqual({ linePath: "M0.0,10.0 L100.0,0.0", areaPath: "M0.0,10.0 L100.0,0.0 L100.0,84 L0.0,84 Z" });
  expect(buildSvgAreaPaths([], 84)).toEqual({ linePath: "", areaPath: "" });
});
