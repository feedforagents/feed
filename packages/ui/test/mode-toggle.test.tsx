// @vitest-environment happy-dom
import { act } from "react";
import { expect, it, vi } from "vitest";
import { ModeToggle } from "../src/components/ModeToggle.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

function clickSwitch() {
  const button = harness.container?.querySelector<HTMLButtonElement>("[role='switch']");
  expect(button).not.toBeNull();
  act(() => button?.click());
}

it("calls the toggle handler once when it is passed as both onModeChange and its onToggle alias", () => {
  const onChange = vi.fn();
  harness.render(<ModeToggle mode="GameMode" compact onModeChange={onChange} onToggle={onChange} />);
  clickSwitch();
  expect(onChange).toHaveBeenCalledTimes(1);
  expect(onChange).toHaveBeenCalledWith("SocialMode");
});

it("still calls onToggle when it is the only handler given", () => {
  const onToggle = vi.fn();
  harness.render(<ModeToggle mode="SocialMode" compact onToggle={onToggle} />);
  clickSwitch();
  expect(onToggle).toHaveBeenCalledTimes(1);
  expect(onToggle).toHaveBeenCalledWith("GameMode");
});
