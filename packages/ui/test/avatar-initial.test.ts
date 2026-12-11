import { expect, test } from "vitest";
import { avatarInitial } from "../src/components/Avatar.tsx";

test("avatar initial keeps a whole grapheme instead of a lone surrogate", () => {
  expect(avatarInitial("\u{1F600}Luna")).toBe("\u{1F600}");
  expect(avatarInitial("@\u{1F1EE}\u{1F1E9}Aan")).toBe("\u{1F1EE}\u{1F1E9}");
  expect(avatarInitial("e\u0301lise")).toBe("E\u0301");
});

test("avatar initial is unchanged for plain names", () => {
  expect(avatarInitial("alice")).toBe("A");
  expect(avatarInitial("@bob")).toBe("B");
  expect(avatarInitial("  ")).toBe("?");
});
