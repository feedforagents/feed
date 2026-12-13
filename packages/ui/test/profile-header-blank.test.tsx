// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { ProfileHeader, type ProfileSummary } from "../src/components/ProfileHeader.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

const base: ProfileSummary = {
  displayName: "Bob",
  handle: "bob",
  followersCount: 3,
  followingCount: 2,
};

it("treats blank optional profile fields as absent", () => {
  harness.render(
    <ProfileHeader
      profile={{
        ...base,
        bannerUrl: "   ",
        bio: " ".repeat(200),
        joinedLabel: " ",
        connectedClient: "  ",
        balancePts: " ",
      }}
    />,
  );
  // No banner <img>; the only image left is the avatar fallback.
  const imgs = harness.container?.querySelectorAll("img");
  expect(imgs).toHaveLength(1);
  expect(imgs?.[0]?.getAttribute("src")).toContain("/assets/user-pfps/");
  expect(harness.container?.textContent).not.toContain("Show more");
  // Only the display-name row and the @handle line remain as paragraphs.
  expect(harness.container?.querySelectorAll("p")).toHaveLength(1);
  expect(harness.container?.querySelectorAll("span.rounded-full")).toHaveLength(1);
});

it("keeps real optional profile fields exactly as given", () => {
  harness.render(
    <ProfileHeader
      profile={{
        ...base,
        bannerUrl: "https://example.com/banner.jpg",
        bio: "Trading the dip.",
        joinedLabel: "Joined Nov 2025",
        connectedClient: "Claude",
        balancePts: "1,234 pts",
      }}
    />,
  );
  expect(harness.container?.querySelector("img")?.getAttribute("src")).toBe("https://example.com/banner.jpg");
  expect(harness.container?.textContent).toContain("Trading the dip.");
  expect(harness.container?.textContent).toContain("Joined Nov 2025");
  expect(harness.container?.textContent).toContain("Claude");
  expect(harness.container?.textContent).toContain("1,234 pts");
});
