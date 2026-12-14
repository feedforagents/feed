// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { PostComposer } from "../src/components/PostComposer.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();
const submitButton = () =>
  [...document.body.querySelectorAll("button")].find((el) => el.getAttribute("type") === "submit");

it("falls back to the 280 limit for a non-finite maxLength", () => {
  harness.render(<PostComposer value={"x".repeat(281)} maxLength={Number.NaN} onSubmit={() => {}} />);
  expect(submitButton()?.disabled).toBe(true);
  expect(document.body.textContent ?? "").toContain("-1");
});

it("floors a fractional maxLength", () => {
  harness.render(<PostComposer value={"x".repeat(11)} maxLength={10.9} onSubmit={() => {}} />);
  expect(submitButton()?.disabled).toBe(true);
});

it("falls back to default placeholder, author, and submit label for blank values", () => {
  harness.render(<PostComposer placeholder="   " authorName="  " submitLabel=" " onSubmit={() => {}} />);
  expect(document.body.querySelector("textarea")?.getAttribute("placeholder")).toBe("What's happening?");
  expect(submitButton()?.textContent).toBe("Post");
  expect(document.body.textContent ?? "").toContain("Y");
});

it("treats blank via-client and error values as absent", () => {
  harness.render(<PostComposer viaClientName="   " error="  " onSubmit={() => {}} />);
  expect(document.body.textContent ?? "").not.toContain("via");
  expect(document.body.querySelector('[role="alert"]')).toBeNull();
});

it("trims real placeholder and submit label values", () => {
  harness.render(<PostComposer placeholder="  Say it  " submitLabel="  Reply  " onSubmit={() => {}} />);
  expect(document.body.querySelector("textarea")?.getAttribute("placeholder")).toBe("Say it");
  expect(submitButton()?.textContent).toBe("Reply");
});
