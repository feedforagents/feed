// @vitest-environment happy-dom
import { afterEach, expect, test, vi } from "vitest";
import { mountTurnstileWidget } from "../src/lib/turnstile.ts";

afterEach(() => {
  vi.restoreAllMocks();
  delete (window as Window & { turnstile?: unknown }).turnstile;
  document.head.querySelectorAll("script").forEach((script) => script.remove());
  document.body.replaceChildren();
});

test("a failed Turnstile script load is retried with a fresh script on the next mount", async () => {
  const appendChild = document.head.appendChild.bind(document.head);
  vi.spyOn(document.head, "appendChild").mockImplementation((node) => {
    const script = node as HTMLScriptElement;
    const src = script.src;
    script.removeAttribute("src");
    const appended = appendChild(node);
    script.setAttribute("src", src);
    return appended;
  });

  const firstNode = document.createElement("div");
  document.body.appendChild(firstNode);
  const cleanupFirst = mountTurnstileWidget(firstNode, "site-key", () => {});
  const firstScript = document.head.querySelector("script");
  expect(firstScript).not.toBeNull();
  firstScript?.dispatchEvent(new window.Event("error"));
  cleanupFirst();
  await Promise.resolve();
  expect(document.head.querySelector("script")).toBeNull();

  const rendered: HTMLElement[] = [];
  const secondNode = document.createElement("div");
  document.body.appendChild(secondNode);
  const cleanupSecond = mountTurnstileWidget(secondNode, "site-key", () => {});
  const secondScript = document.head.querySelector("script");
  expect(secondScript).not.toBeNull();
  expect(secondScript).not.toBe(firstScript);
  (window as Window & { turnstile?: unknown }).turnstile = {
    render: (container: HTMLElement) => { rendered.push(container); return "widget-1"; },
    remove: () => {},
    reset: () => {},
  };
  secondScript?.dispatchEvent(new window.Event("load"));
  await Promise.resolve();
  await Promise.resolve();
  expect(rendered).toEqual([secondNode]);
  cleanupSecond();
});
