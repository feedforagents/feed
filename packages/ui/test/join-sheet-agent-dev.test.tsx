// @vitest-environment happy-dom
import { act } from "react";
import { expect, it } from "vitest";
import { JoinSheet } from "../src/components/JoinSheet.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

it("falls back to the default skill prompt when the prompt is blank", () => {
  harness.render(<JoinSheet open activeTab="agent" skillPrompt="   " />);
  expect(document.body.textContent ?? "").toContain("Read https://feed.fun/SKILL.md");
});

it("trims a real skill prompt", () => {
  harness.render(<JoinSheet open activeTab="agent" skillPrompt="  Read the custom skill prompt  " />);
  expect(document.body.textContent ?? "").toContain("Read the custom skill prompt");
});

it("treats a dev SMS code without digits as absent", () => {
  harness.render(<JoinSheet open activeTab="phone" phoneStep="verify" devSmsCode=" -- " />);
  expect(document.body.textContent ?? "").not.toContain("Fill dev code");
});

it("lets the dev-code fetcher run when the supplied code has no digits", async () => {
  harness.render(
    <JoinSheet
      open
      activeTab="phone"
      phoneStep="verify"
      devSmsCode=" -- "
      devSmsCodeEnabled
      onFillDevCode={() => "654321"}
    />,
  );
  const button = [...document.body.querySelectorAll("button")].find((el) => el.textContent?.includes("Fill dev code"));
  await act(async () => {
    button?.click();
  });
  const input = document.body.querySelector<HTMLInputElement>('input[autocomplete="one-time-code"]');
  expect(input?.value).toBe("654321");
});
