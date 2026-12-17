// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { ProfileHeader } from "../src/components/ProfileHeader.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("reads a ProfileHeader connectedAgentMark cased or padded as the mark it names", () => {
  harness.render(
    <ProfileHeader
      profile={{
        displayName: "A",
        handle: "a",
        followersCount: 1,
        followingCount: 2,
        connectedClient: "Connected client",
        connectedAgentMark: " claude " as never,
      }}
    />,
  );
  const html = harness.container?.innerHTML ?? "";
  expect(html).toContain(">Claude<");
  expect(html).not.toContain("> claude <");
});
