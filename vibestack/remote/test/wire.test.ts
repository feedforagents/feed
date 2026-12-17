import { describe, expect, it } from "vitest";
import { lineReader } from "../wire.ts";

describe("lineReader", () => {
  it("hands over complete lines across chunk boundaries and skips blank lines", () => {
    const seen: string[] = [];
    const read = lineReader((line) => seen.push(line));
    read("a\n\nb");
    read("c\nd\n");
    expect(seen).toEqual(["a", "bc", "d"]);
  });

  it("does not re-deliver lines already handed to a throwing callback", () => {
    const seen: string[] = [];
    let fail = true;
    const read = lineReader((line) => {
      seen.push(line);
      if (line === "b" && fail) {
        fail = false;
        throw new Error("boom");
      }
    });
    expect(() => read("a\nb\nc\n")).toThrow("boom");
    read("d\n");
    expect(seen).toEqual(["a", "b", "c", "d"]);
  });
});
