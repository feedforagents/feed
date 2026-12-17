// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { ProfileHeader } from "../src/components/ProfileHeader.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const profile = { displayName: "Ada", handle: "ada", followersCount: 1, followingCount: 2, balancePts: "1,000 pts" };
it("reads ProfileHeader mode cased or padded as the mode it names", () => {
  harness.render(<ProfileHeader profile={profile} mode={" gamemode " as never} />);
  expect(harness.container?.innerHTML).toContain("1,000 pts");
  harness.render(<ProfileHeader profile={profile} mode={" SOCIALMODE " as never} />);
  expect(harness.container?.innerHTML).not.toContain("1,000 pts");
  harness.render(<ProfileHeader profile={profile} mode={"sideways" as never} />);
  expect(harness.container?.innerHTML).toContain("1,000 pts");
});
