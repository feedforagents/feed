import { describe, expect, test } from "vitest";
import { dispatchPreviewAction } from "../src/page/componentsModel.ts";

const noStep = async () => {};

describe("dispatchPreviewAction", () => {
  test("summarises ordinary arguments as JSON", () => {
    expect(dispatchPreviewAction("onChange", ["abc", 3, true], undefined, noStep)).toBe('onChange("abc", 3, true)');
  });

  test("does not throw on arguments JSON cannot stringify", () => {
    const circular: Record<string, unknown> = { name: "x" };
    circular.self = circular;
    expect(dispatchPreviewAction("onChange", [circular], undefined, noStep)).toBe("onChange([object])");
    expect(dispatchPreviewAction("onChange", [10n], undefined, noStep)).toBe("onChange([bigint])");
    expect(dispatchPreviewAction("onChange", [undefined], undefined, noStep)).toBe("onChange(undefined)");
  });
});
