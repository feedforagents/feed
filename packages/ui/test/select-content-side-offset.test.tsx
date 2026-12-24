// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../src/components/Select.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("a non-finite SelectContent sideOffset reads as no offset", () => {
  harness.render(
    <Select open>
      <SelectTrigger>
        <SelectValue placeholder="Pick" />
      </SelectTrigger>
      <SelectContent sideOffset={Number.NaN}>
        <SelectItem value="a">Alpha</SelectItem>
      </SelectContent>
    </Select>,
  );
  expect(document.body.textContent).toContain("Alpha");
  const wrapper = document.body.querySelector("[data-radix-popper-content-wrapper]");
  expect(wrapper?.getAttribute("style") ?? "").not.toContain("NaN");
  harness.render(
    <Select open>
      <SelectTrigger>
        <SelectValue placeholder="Pick" />
      </SelectTrigger>
      <SelectContent sideOffset={4}>
        <SelectItem value="a">Alpha</SelectItem>
      </SelectContent>
    </Select>,
  );
  expect(document.body.textContent).toContain("Alpha");
});
