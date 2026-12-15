// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, it } from "vitest";
import { BuildDrawer } from "../src/page/Build.tsx";
import { S } from "../src/page/studio.ts";

afterEach(() => {
  S.drawer = false;
  S.snap = undefined;
  document.body.innerHTML = "";
});

it('a check stage mark is named by its result, not its glyph (spec/index.md, "Story: Check")', async () => {
  S.drawer = true;
  S.snap = {
    project: { id: ".", name: "Door", root: "." },
    session: { unpublished: false, waiting: 0, job: "Idle", verdict: "Unknown", previewing: false },
    heard: true,
    specs: [],
    graphs: {},
    review: [],
    signOff: false,
    prompt: "",
    check: {
      results: [
        { ok: true, stage: "model", summary: "model ok", detail: "" },
        { ok: false, stage: "types", summary: "types broke", detail: "" },
      ],
      finished: 1,
    },
    jobs: {},
    agents: [],
    app: { log: [], buildable: false },
  };
  const host = document.createElement("div");
  document.body.append(host);
  await act(async () => createRoot(host).render(<BuildDrawer />));
  const named = [...host.querySelectorAll('[role="img"]')].map((el) => el.getAttribute("aria-label"));
  expect(named).toContain("model: passed");
  expect(named).toContain("types: failed");
  expect(host.querySelector('li[aria-label="model: passed"]')).toBeNull();
});
