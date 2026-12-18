// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Button } from "../src/components/Button.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("a padded or cased Button type reads as the type it names, and an unknown type does not submit", () => {
  harness.render(<Button type={" RESET " as never}>Clear</Button>);
  expect(harness.container?.querySelector("button")?.getAttribute("type")).toBe("reset");
  harness.render(<Button type={"launch" as never}>Go</Button>);
  expect(harness.container?.querySelector("button")?.getAttribute("type")).toBe("button");
});
