// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { ProfileHeader } from "../src/components/ProfileHeader.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const profile = { displayName: "Ada", handle: "ada", followersCount: 1, followingCount: 2 };
const followBtn = () => [...(harness.container?.querySelectorAll("button") ?? [])].find((b) => b.textContent === "Follow") as HTMLButtonElement | undefined;
it('reads ProfileHeader disabled/loading "false" as actionable and "true" as blocked', () => {
  harness.render(<ProfileHeader profile={profile} onFollowToggle={() => {}} disabled={"false" as never} loading={"false" as never} />);
  expect(followBtn()?.disabled).toBe(false);
  harness.render(<ProfileHeader profile={profile} onFollowToggle={() => {}} disabled={" TRUE " as never} />);
  expect(followBtn()?.disabled).toBe(true);
  harness.render(<ProfileHeader profile={profile} onFollowToggle={() => {}} loading={" TRUE " as never} />);
  expect(followBtn()?.disabled).toBe(true);
  harness.render(<ProfileHeader profile={profile} onFollowToggle={() => {}} />);
  expect(followBtn()?.disabled).toBe(false);
});
