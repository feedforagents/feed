// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { JoinSheet } from "../src/components/JoinSheet.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

it("falls back to the masked pending email when the masked value is blank", () => {
  harness.render(<JoinSheet open emailStep="sent" pendingEmailMasked="   " pendingEmail="ada@example.com" />);
  expect(document.body.textContent ?? "").toContain("a***@example.com");
});

it("treats blank pending email and dev magic link values as absent", () => {
  harness.render(
    <JoinSheet open emailStep="sent" pendingEmailMasked="  " pendingEmail="  " devEmailLinkEnabled devEmailMagicLinkUrl="   " />,
  );
  const text = document.body.textContent ?? "";
  expect(text).toContain("your inbox");
  expect(text).not.toContain("Open dev magic link");
});

it("trims real masked email and dev magic link values", () => {
  const opened: Array<string | undefined> = [];
  harness.render(
    <JoinSheet
      open
      emailStep="sent"
      pendingEmailMasked=" a***@example.com "
      devEmailLinkEnabled
      devEmailMagicLinkUrl=" https://example.com/magic "
      onOpenDevMagicLink={(url) => opened.push(url)}
    />,
  );
  expect(document.body.textContent ?? "").toContain("a***@example.com");
  const button = [...document.body.querySelectorAll("button")].find((el) => el.textContent?.includes("Open dev magic link"));
  button?.click();
  expect(opened).toEqual(["https://example.com/magic"]);
});
