// @vitest-environment happy-dom
import { afterEach, beforeEach, expect, it } from "vitest";
import { Avatar, getDefaultAvatarUrl } from "../src/components/Avatar.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();
const originalImage = window.Image;

class LoadedImage {
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;
  set src(_value: string) {
    this.onload?.();
  }
}

beforeEach(() => {
  window.Image = LoadedImage as unknown as typeof window.Image;
});

afterEach(() => {
  window.Image = originalImage;
});

function renderedImgSrc(): string | null {
  return harness.container?.querySelector("img")?.getAttribute("src") ?? null;
}

it("an empty src does not block the seeded fallback image", () => {
  harness.render(<Avatar name="Alice" src="" seed="alice" />);

  expect(renderedImgSrc()).toBe(getDefaultAvatarUrl("alice"));
});

it("a whitespace src does not block the explicit fallback image", () => {
  harness.render(<Avatar name="Alice" src="  " fallbackSrc="/fallback.jpg" />);

  expect(renderedImgSrc()).toBe("/fallback.jpg");
});

it("a blank fallbackSrc does not block the seeded fallback image", () => {
  harness.render(<Avatar name="Alice" fallbackSrc="" seed="alice" />);

  expect(renderedImgSrc()).toBe(getDefaultAvatarUrl("alice"));
});

it("a real src still wins over the seeded fallback image", () => {
  harness.render(<Avatar name="Alice" src="/alice.jpg" seed="alice" />);

  expect(renderedImgSrc()).toBe("/alice.jpg");
});

it("an empty src with no seed or fallback still shows the initial", () => {
  harness.render(<Avatar name="Alice" src="" />);

  expect(renderedImgSrc()).toBeNull();
  expect(harness.container?.textContent).toContain("A");
});
