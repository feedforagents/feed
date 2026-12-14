// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, it } from "vitest";
import { Prototypes } from "../src/page/Prototypes.tsx";
import { S } from "../src/page/studio.ts";

afterEach(() => {
  S.prototypes = undefined;
  S.protoPick = undefined;
  document.body.innerHTML = "";
});

it('mobile-viewport note markers are named images, not silent icons (spec/index.md, "Story: Preview the app")', async () => {
  S.prototypes = {
    slot: 0,
    exists: true,
    filesStamp: "",
    notesStamp: "",
    files: [{ file: "alpha.html", title: "Alpha", openNotes: 1 }],
    notes: [{ id: "n1", file: "alpha.html", xy: [0, 0], vp: "m", note: "one" }],
  };
  S.protoNotesOpen = true;
  S.protoPick = { file: "alpha.html", xy: [0, 0], vp: "m" };

  const container = document.body.appendChild(document.createElement("div"));
  const root = createRoot(container);
  await act(() => Promise.resolve(root.render(<Prototypes />)));

  const markers = container.querySelectorAll('span[aria-label="Mobile viewport"]');
  expect(markers.length).toBe(2);
  for (const marker of markers) expect(marker.getAttribute("role")).toBe("img");
  await act(() => Promise.resolve(root.unmount()));
});
