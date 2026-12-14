// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Textarea } from "../src/components/Textarea.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("treats a blank Textarea placeholder as absent", () => {
  harness.render(<Textarea aria-label="Notes" placeholder="   " />);
  expect(harness.container?.querySelector("textarea")?.getAttribute("placeholder")).toBeNull();
});
it("trims and keeps a real Textarea placeholder", () => {
  harness.render(<Textarea aria-label="Notes" placeholder="  Write here  " />);
  expect(harness.container?.querySelector("textarea")?.getAttribute("placeholder")).toBe("Write here");
});
