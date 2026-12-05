// @vitest-environment happy-dom
// spec/app/onboarding.md, "Story: Queue gated actions in the JoinSheet and dismiss the first-visit explainer"
import { afterEach, expect, it, vi } from "vitest";
import type * as AuthStore from "../src/web/store-auth.ts";
import type * as CoreStore from "../src/web/store-core.ts";
import { aliceViewer, stubFetch } from "./moderation-fixtures.ts";

afterEach(() => {
  vi.resetModules();
  vi.unstubAllGlobals();
  localStorage.clear();
});

async function setupGuest(signInPath: string) {
  let signedIn = false;
  let createdPosts = 0;
  stubFetch((url, method) => {
    const path = new URL(url, "https://feed.local").pathname;
    if (path === "/api/auth/me") {
      return Promise.resolve(Response.json(signedIn ? { authenticated: true, viewer: aliceViewer } : { authenticated: false, viewer: null }));
    }
    if (path === signInPath || path === "/api/auth/email/verify") {
      signedIn = true;
      return Promise.resolve(Response.json({ status: "signed_in" }));
    }
    if (path === "/api/auth/email/start") return Promise.resolve(Response.json({ emailMasked: "a***@example.com" }));
    if (path === "/api/posts" && method === "POST") {
      createdPosts += 1;
      return Promise.resolve(Response.json({ id: `post-${createdPosts}` }));
    }
    return Promise.resolve(Response.json({}));
  });
  const core = await import("../src/web/store-core.ts");
  const auth = await import("../src/web/store-auth.ts");
  const world = await import("../src/web/store-world.ts");
  core.setStoreState({ viewer: null, pendingAction: null, joinSheetOpen: false, route: "Home" });
  expect(await world.createPost("Queued guest post")).toEqual({ kind: "queued" });
  expect(await auth.requestEmailMagicLink("alice@example.com")).toBe(true);
  return { core, auth, postsCreated: () => createdPosts };
}

const otherDoors: ReadonlyArray<{ readonly door: string; readonly path: string; readonly signIn: (core: typeof CoreStore, auth: typeof AuthStore) => Promise<unknown> }> = [
  {
    door: "phone sign-in",
    path: "/api/auth/phone/verify",
    signIn: (core, auth) => {
      core.setStoreState({ pendingPhoneE164: "+15555550101" });
      return auth.verifySmsCode("123456");
    },
  },
  {
    door: "phone sign-up",
    path: "/api/auth/phone/onboard",
    signIn: (core, auth) => {
      core.setStoreState({ pendingOnboardingToken: "pending-1" });
      return auth.completePhoneOnboard({ username: "alice", ageConfirmed: true, acceptedTerms: true });
    },
  },
  {
    door: "reviewer sign-in",
    path: "/api/auth/reviewer/login",
    signIn: (_core, auth) => auth.submitReviewerLogin({ identifier: "reviewer", password: "secret" }),
  },
];

it.each(otherDoors)('a queued post completed through $door is not posted again by a later email sign-in (spec/app/onboarding.md, "Story: Queue gated actions in the JoinSheet and dismiss the first-visit explainer")', async ({ path, signIn }) => {
  const { core, auth, postsCreated } = await setupGuest(path);

  await signIn(core, auth);
  expect(postsCreated()).toBe(1);

  await auth.verifyEmailMagicLink("token-1");
  expect(core.getStoreSnapshot().emailVerifyStatus).toBe("signed_in");
  expect(postsCreated()).toBe(1);
});

it.each(otherDoors)('a post queued in another tab completes once through $door and is not posted again by a later email sign-in (spec/app/onboarding.md, "Story: Queue gated actions in the JoinSheet and dismiss the first-visit explainer")', async ({ path, signIn }) => {
  const { core, auth, postsCreated } = await setupGuest(path);
  core.setStoreState({ pendingAction: null });

  await signIn(core, auth);
  expect(postsCreated()).toBe(1);

  await auth.verifyEmailMagicLink("token-1");
  expect(postsCreated()).toBe(1);
});

it('a queued post still completes once through the email door (spec/app/onboarding.md, "Story: Queue gated actions in the JoinSheet and dismiss the first-visit explainer")', async () => {
  const { core, auth, postsCreated } = await setupGuest("/api/auth/email/verify");
  core.setStoreState({ pendingAction: null });

  await auth.verifyEmailMagicLink("token-1");
  expect(postsCreated()).toBe(1);
});
