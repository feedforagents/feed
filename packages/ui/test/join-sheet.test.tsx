// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { JoinSheet } from "../src/components/JoinSheet.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

it("treats a blank pending action label and error as absent", () => {
  harness.render(<JoinSheet open pendingActionLabel="   " error="  " />);
  const text = document.body.textContent ?? "";
  expect(text).toContain("Sign in with email, phone, or connect one AI agent.");
  expect(text).not.toContain("Sign in to .");
  expect(document.body.querySelector('[role="alert"]')).toBeNull();
});

it("trims a real pending action label and error", () => {
  harness.render(<JoinSheet open pendingActionLabel=" like this post " error=" Nope " />);
  const text = document.body.textContent ?? "";
  expect(text).toContain("Sign in to like this post. New verified accounts receive 100 pts.");
  expect(document.body.querySelector('[role="alert"]')?.textContent).toBe("Nope");
});
