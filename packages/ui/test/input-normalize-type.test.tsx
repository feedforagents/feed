// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Input } from "../src/components/Input.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("normalizes a miscased or padded Input type", () => {
  harness.render(<Input type={" EMAIL " as never} aria-label="Email" />);
  expect(harness.container?.querySelector("input")?.getAttribute("type")).toBe("email");
});
it("falls back to text for an unknown Input type", () => {
  harness.render(<Input type={"bogus" as never} aria-label="Name" />);
  expect(harness.container?.querySelector("input")?.getAttribute("type")).toBe("text");
});
