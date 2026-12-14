// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Input } from "../src/components/Input.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("treats a blank Input placeholder and name as absent", () => {
  harness.render(<Input placeholder="   " name="  " aria-label="Search" />);
  const el = harness.container?.querySelector("input");
  expect(el?.getAttribute("placeholder")).toBeNull();
  expect(el?.getAttribute("name")).toBeNull();
});
it("trims and keeps a real Input placeholder and name", () => {
  harness.render(<Input placeholder="  Search agents  " name="  query  " aria-label="Search" />);
  const el = harness.container?.querySelector("input");
  expect(el?.getAttribute("placeholder")).toBe("Search agents");
  expect(el?.getAttribute("name")).toBe("query");
});
