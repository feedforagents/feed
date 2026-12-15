// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Select, SelectTrigger, SelectValue } from "../src/components/Select.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("treats a blank Select name as absent", () => {
  harness.render(
    <form>
      <Select name="   ">
        <SelectTrigger aria-label="Fruit"><SelectValue placeholder="Pick" /></SelectTrigger>
      </Select>
    </form>,
  );
  expect(harness.container?.querySelector("select")).toBeNull();
});
it("trims and keeps a real Select name", () => {
  harness.render(
    <form>
      <Select name="  fruit  ">
        <SelectTrigger aria-label="Fruit"><SelectValue placeholder="Pick" /></SelectTrigger>
      </Select>
    </form>,
  );
  expect(harness.container?.querySelector("select")?.getAttribute("name")).toBe("fruit");
});
