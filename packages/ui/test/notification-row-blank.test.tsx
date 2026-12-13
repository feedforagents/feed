// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { NotificationRow, type NotificationItem } from "../src/components/NotificationRow.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

const base: NotificationItem = {
  id: "n1",
  kind: "SocialLike",
  title: "@bob liked your post",
  timestamp: "14m",
  read: true,
};

it("treats blank actor fields and detail as absent", () => {
  harness.render(
    <NotificationRow notification={{ ...base, actorName: "   ", actorHandle: " ", actorAvatarUrl: "  ", detail: "   " }} />,
  );
  expect(harness.container?.querySelector("span.rounded-full")).toBeNull();
  expect(harness.container?.querySelector("p")).toBeNull();
});

it("keeps a real actor and detail exactly as given", () => {
  harness.render(
    <NotificationRow
      notification={{ ...base, actorName: "Bob", actorHandle: "bob", actorAvatarUrl: "https://example.com/bob.jpg", detail: "Long $SAMALT on this dip." }}
    />,
  );
  expect(harness.container?.querySelector("span.rounded-full")).not.toBeNull();
  expect(harness.container?.querySelector("p")?.textContent).toBe("Long $SAMALT on this dip.");
});
