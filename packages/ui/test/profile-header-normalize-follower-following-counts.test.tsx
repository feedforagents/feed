// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { ProfileHeader } from "../src/components/ProfileHeader.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("reads ProfileHeader follower and following counts as whole counts", () => {
  harness.render(
    <ProfileHeader profile={{ displayName: "A", handle: "a", followersCount: 3.9, followingCount: Number.NaN }} />,
  );
  const text = harness.container?.textContent ?? "";
  expect(text).toContain("3 Followers");
  expect(text).toContain("0 Following");
  expect(text).not.toContain("3.9");
  expect(text).not.toContain("NaN");
});
