// A spec's Markdown read as an outline and written back (../src/markdown.ts).
import { expect, it } from "vitest";
import { outlineOf, textOf } from "../src/markdown.ts";

it('a rule before the first story is written back without inventing a story heading (spec/index.md, "A new session has nothing to do")', () => {
  const text = "# Door\n\nIntro.\n\n### It opens\n\nBody.\n\n## Story: Use\n\n### It closes\n\nDone.\n";
  expect(textOf(outlineOf("spec/door.md", text))).toBe(text);
  // An empty story heading that is on disk keeps its origin, so it is still written back as it was.
  const headed = "# Door\n\n## \n\n### It opens\n\nBody.\n";
  expect(textOf(outlineOf("spec/door.md", headed))).toBe(headed);
});
