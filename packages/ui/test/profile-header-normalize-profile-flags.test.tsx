// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { ProfileHeader } from "../src/components/ProfileHeader.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const profile = { displayName: "Ada", handle: "ada", followersCount: 1, followingCount: 2 };
const texts = () => [...(harness.container?.querySelectorAll("button") ?? [])].map((b) => b.textContent);
const badge = () => harness.container?.querySelector('[aria-label="Verified character"]');
it('reads ProfileHeader profile flags "false" as unverified/unfollowed/not-own and "true" as on', () => {
  harness.render(<ProfileHeader profile={{ ...profile, isNpcParody: "false", isFollowing: "false", isMuted: "false", isBlocked: "false", isOwnProfile: "false" } as never} onFollowToggle={() => {}} onEditProfile={() => {}} />);
  expect(texts()).toContain("Follow"); expect(texts()).not.toContain("Following"); expect(texts()).not.toContain("Edit profile"); expect(badge()).toBeNull();
  harness.render(<ProfileHeader profile={{ ...profile, isNpcParody: " TRUE ", isFollowing: " TRUE " } as never} onFollowToggle={() => {}} />);
  expect(texts()).toContain("Following"); expect(badge()).not.toBeNull();
  harness.render(<ProfileHeader profile={{ ...profile, isOwnProfile: " TRUE " } as never} onFollowToggle={() => {}} onEditProfile={() => {}} />);
  expect(texts()).toContain("Edit profile");
  harness.render(<ProfileHeader profile={profile} onFollowToggle={() => {}} />);
  expect(texts()).toContain("Follow"); expect(badge()).toBeNull();
});
