// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Button } from "../src/components/Button.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

it("normalizes miscased variant, size, and shape", () => {
  harness.render(
    <Button variant={" DESTRUCTIVE " as never} size={" LG " as never} shape={" Pill " as never}>
      Delete
    </Button>,
  );
  const button = harness.container?.querySelector("button");
  expect(button?.className).toContain("bg-danger-solid");
  expect(button?.className).toContain("h-10");
  expect(button?.className).toContain("rounded-full");
});

it("falls back to the defaults for unknown options", () => {
  harness.render(
    <Button variant={"bogus" as never} size={"huge" as never} shape={"square" as never}>
      Save
    </Button>,
  );
  const button = harness.container?.querySelector("button");
  expect(button?.className).toContain("bg-feed-brand");
  expect(button?.className).toContain("h-9");
  expect(button?.className).toContain("rounded-md");
});

it("still renders known options and defaults as before", () => {
  harness.render(<Button variant="outline" size="sm">Cancel</Button>);
  let button = harness.container?.querySelector("button");
  expect(button?.className).toContain("border-border");
  expect(button?.className).toContain("h-8");

  harness.render(<Button>Go</Button>);
  button = harness.container?.querySelector("button");
  expect(button?.className).toContain("bg-feed-brand");
  expect(button?.className).toContain("h-9");
});
