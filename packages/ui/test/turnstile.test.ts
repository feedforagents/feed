// @vitest-environment happy-dom
import { expect, test } from "vitest";
import { mountTurnstileWidget } from "../src/lib/turnstile.ts";

test("a failed Turnstile script load is retried with a fresh script on the next mount", async () => {
  const firstNode = document.createElement("div");
  document.body.appendChild(firstNode);
  const cleanupFirst = mountTurnstileWidget(firstNode, "site-key", () => {});
  const firstScript = document.head.querySelector("script");
  expect(firstScript).not.toBeNull();
  firstScript?.dispatchEvent(new window.Event("error"));
  cleanupFirst();
  await Promise.resolve();

  const rendered: string[] = [];
  (window as Window & { turnstile?: unknown }).turnstile = {
    render: () => { rendered.push("render"); return "widget-1"; },
    remove: () => {},
    reset: () => {},
  };
  const secondNode = document.createElement("div");
  document.body.appendChild(secondNode);
  const cleanupSecond = mountTurnstileWidget(secondNode, "site-key", () => {});
  const secondScript = document.head.querySelector("script");
  expect(secondScript).not.toBeNull();
  expect(secondScript).not.toBe(firstScript);
  secondScript?.dispatchEvent(new window.Event("load"));
  await Promise.resolve();
  await Promise.resolve();
  expect(rendered).toEqual(["render"]);
  cleanupSecond();
});
