// spec/app/navigation.md, "Story: Browse public world content without a login wall"
import { expect, it } from "vitest";
import { decodeArticle } from "../src/web/types.ts";

it("reads article category with trailing punctuation as the bare category", () => {
  expect(decodeArticle({ id: "a1", category: "Climax!" })?.category).toBe("Climax");
  expect(decodeArticle({ id: "a1", category: "Climax_" })?.category).toBe("Climax");
  expect(decodeArticle({ id: "a1", category: " Climax!" })?.category).toBe("Climax");
  expect(decodeArticle({ id: "a1", category: "Climax2" })?.category).toBe("Climax2");
  expect(decodeArticle({ id: "a1", category: "café!" })?.category).toBe("café");
  expect(decodeArticle({ id: "a1", category: "!Climax" })?.category).toBe("Climax");
  expect(decodeArticle({ id: "a1", category: "(Climax)" })?.category).toBe("Climax");
  expect(decodeArticle({ id: "a1", category: "!!!" })?.category).toBeUndefined();
});
