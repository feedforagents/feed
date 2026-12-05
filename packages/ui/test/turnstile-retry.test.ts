// @vitest-environment happy-dom
import { expect, it, vi } from "vitest";
import { mountTurnstileWidget } from "../src/lib/turnstile.ts";

const SCRIPT_SELECTOR = 'script[src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"]';

it('Reopening sign-in after the Turnstile script fails to load retries with a fresh script (spec/app/index.md, "Story: Browse, switch modes, and sign in through the JoinSheet")', async () => {
  const firstNode = document.createElement("div");
  document.body.appendChild(firstNode);
  const unmountFirst = mountTurnstileWidget(firstNode, "site-key", () => {});
  const failedScript = document.querySelector<HTMLScriptElement>(SCRIPT_SELECTOR);
  expect(failedScript).not.toBeNull();
  failedScript?.dispatchEvent(new window.Event("error"));
  await vi.waitFor(() => expect(failedScript?.isConnected).toBe(false));
  unmountFirst();

  const render = vi.fn(() => "widget-1");
  const secondNode = document.createElement("div");
  document.body.appendChild(secondNode);
  const unmountSecond = mountTurnstileWidget(secondNode, "site-key", () => {});
  const retryScript = document.querySelector<HTMLScriptElement>(SCRIPT_SELECTOR);
  expect(retryScript).not.toBeNull();
  expect(retryScript).not.toBe(failedScript);
  (window as Window & { turnstile?: unknown }).turnstile = { render, remove: vi.fn(), reset: vi.fn() };
  retryScript?.dispatchEvent(new window.Event("load"));
  await vi.waitFor(() => expect(render).toHaveBeenCalledTimes(1));
  unmountSecond();
});
