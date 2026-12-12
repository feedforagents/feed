import { expect, test } from "vitest";
import { textOf } from "../src/markdown.ts";

const outlineWithRuleBody = (body: string) => ({
  title: "Spec",
  body: "",
  counter: 3,
  stories: [
    {
      id: 1,
      title: "Story",
      body: "",
      origin: "",
      rules: [{ id: 2, title: "Rule", body, origin: "" }],
    },
  ],
});

test("tidy text ends with exactly one newline even when the last body has none", () => {
  expect(textOf(outlineWithRuleBody("prose"), true)).toBe("# Spec\n\n## Story\n\n### Rule\nprose\n");
  expect(textOf(outlineWithRuleBody("prose\n"), true)).toBe("# Spec\n\n## Story\n\n### Rule\nprose\n");
  expect(textOf(outlineWithRuleBody("prose\n\n\n"), true)).toBe("# Spec\n\n## Story\n\n### Rule\nprose\n");
});

test("untidy text and an empty tidy outline are unchanged", () => {
  expect(textOf(outlineWithRuleBody("prose"))).toBe("# Spec\n## Story\n### Rule\nprose");
  expect(textOf({ title: "", body: "", stories: [], counter: 1 }, true)).toBe("");
});
