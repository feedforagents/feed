// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Separator } from "../src/components/Separator.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

it("renders horizontal by default and vertical when asked", () => {
  harness.render(<Separator />);
  let el = harness.container?.firstElementChild;
  expect(el?.getAttribute("data-orientation")).toBe("horizontal");
  expect(el?.className).toContain("h-px");
  expect(el?.className).toContain("w-full");

  harness.render(<Separator orientation="vertical" />);
  el = harness.container?.firstElementChild;
  expect(el?.getAttribute("data-orientation")).toBe("vertical");
  expect(el?.className).toContain("w-px");
  expect(el?.className).toContain("h-full");
});

it("normalizes a miscased or padded orientation", () => {
  harness.render(<Separator orientation={" VERTICAL " as never} />);
  const el = harness.container?.firstElementChild;
  expect(el?.getAttribute("data-orientation")).toBe("vertical");
  expect(el?.className).toContain("w-px");
});

it("falls back to horizontal for an unknown orientation", () => {
  harness.render(<Separator orientation={"diagonal" as never} />);
  const el = harness.container?.firstElementChild;
  expect(el?.getAttribute("data-orientation")).toBe("horizontal");
  expect(el?.className).toContain("h-px");
  expect(el?.className).toContain("w-full");
  expect(el?.className).not.toContain("w-px");
});
