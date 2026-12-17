import { describe, expect, it } from "vitest";
import { dirOfSlug, slugOf } from "../depot.ts";

describe("spec pool slug", () => {
  it("round-trips a cache directory whose name holds a tilde", () => {
    expect(dirOfSlug(slugOf("packages/ui/.spec-cache"))).toBe("packages/ui/.spec-cache");
    expect(dirOfSlug(slugOf("a~b/.spec-cache"))).toBe("a~b/.spec-cache");
    expect(dirOfSlug(slugOf("a/b/.spec-cache"))).toBe("a/b/.spec-cache");
    expect(slugOf("a~b/.spec-cache")).not.toBe(slugOf("a/b/.spec-cache"));
    expect(dirOfSlug(slugOf("~a/.spec-cache/sub~"))).toBe("~a/.spec-cache/sub~");
    expect(dirOfSlug(slugOf("a~/.spec-cache"))).toBe("a~/.spec-cache");
    expect(dirOfSlug(slugOf("a/~/.spec-cache"))).toBe("a/~/.spec-cache");
    expect(slugOf("a~/.spec-cache")).not.toBe(slugOf("a/~/.spec-cache"));
    expect(dirOfSlug(slugOf("a%7Eb/.spec-cache"))).toBe("a%7Eb/.spec-cache");
  });

  it("still reads a slug written before tildes were escaped, and refuses escapes", () => {
    expect(dirOfSlug("packages~ui~.spec-cache")).toBe("packages/ui/.spec-cache");
    expect(dirOfSlug("..~.spec-cache")).toBeNull();
    expect(dirOfSlug("a~node_modules~.spec-cache")).toBeNull();
    expect(dirOfSlug("a~b")).toBeNull();
  });
});
