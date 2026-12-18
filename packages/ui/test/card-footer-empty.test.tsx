// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { CardFooter } from "../src/components/Card.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("an empty CardFooter renders no action row", () => {
  harness.render(<CardFooter>{null}</CardFooter>);
  expect(harness.container?.querySelector("div")).toBeNull();
  harness.render(<CardFooter>   </CardFooter>);
  expect(harness.container?.querySelector("div")).toBeNull();
  harness.render(
    <CardFooter>
      <button type="button">Save</button>
    </CardFooter>,
  );
  expect(harness.container?.textContent).toContain("Save");
});
