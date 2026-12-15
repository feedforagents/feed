// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Textarea } from "../src/components/Textarea.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("treats a blank Textarea placeholder and name as absent and trims a padded name", () => {
  harness.render(<Textarea aria-label="Bio" placeholder="   " name="  " />);
  const blank = harness.container?.querySelector("textarea");
  expect(blank?.hasAttribute("placeholder")).toBe(false);
  expect(blank?.hasAttribute("name")).toBe(false);
  harness.render(<Textarea aria-label="Bio" placeholder="Tell us" name=" bio " />);
  const padded = harness.container?.querySelector("textarea");
  expect(padded?.getAttribute("placeholder")).toBe("Tell us");
  expect(padded?.getAttribute("name")).toBe("bio");
});
it("keeps a valid Textarea placeholder and name", () => {
  harness.render(<Textarea aria-label="Bio" placeholder="Tell us" name="bio" />);
  const el = harness.container?.querySelector("textarea");
  expect(el?.getAttribute("placeholder")).toBe("Tell us");
  expect(el?.getAttribute("name")).toBe("bio");
});
