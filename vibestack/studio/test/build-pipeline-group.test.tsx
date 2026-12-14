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

it('the activity pipeline is the named group its label claims (spec/index.md, "Story: Check")', async () => {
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
    jobs: {},
    agents: [],
    app: { log: [], buildable: false },
  };

  const container = document.body.appendChild(document.createElement("div"));
  const root = createRoot(container);
  await act(() => Promise.resolve(root.render(<BuildDrawer />)));

  const pipeline = container.querySelector('[aria-label="Where the project stands"]');
  expect(pipeline).not.toBeNull();
  expect(pipeline?.getAttribute("role")).toBe("group");
  expect(pipeline?.textContent).toContain("Edit");
  expect(pipeline?.textContent).toContain("Check");
  await act(() => Promise.resolve(root.unmount()));
});
