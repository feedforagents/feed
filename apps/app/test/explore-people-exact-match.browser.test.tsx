// spec/app/navigation.md, "Story: Browse public world content without a login wall"
import { act } from "react";
import type { Root } from "react-dom/client";
import { expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";
import { installAppTestLifecycle, installMockNetwork, mountApp } from "./app-test-helpers.tsx";

const opened: Root[] = [];
installAppTestLifecycle(opened);

it('Shows the exact-handle account in the Explore Top people preview (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async () => {
  const actor = (n: number) => ({
    id: `actor-alicefan${n}`,
    username: `alicefan${n}`,
    name: `Alice Fan ${n}`,
    description: "",
    avatarUrl: null,
    isParody: true,
    viewerFollows: false,
  });
  installMockNetwork((path, url) => {
    if (path === "/api/auth/me") return { authenticated: false, viewer: null };
    if (path === "/api/explore") {
      if (url.searchParams.get("q") !== "alice") {
        return { articles: [], trending: [], search: { posts: [], accounts: [], actors: [], organizations: [], tags: [] } };
      }
      return {
        articles: [],
        trending: [],
        search: {
          posts: [],
          accounts: [
            { accountId: "acct-alice", handle: "alice", displayName: "Alice", bio: "", avatarUrl: null, viewerFollows: false },
          ],
          actors: [actor(1), actor(2), actor(3)],
          organizations: [],
          tags: [],
        },
      };
    }
    return undefined;
  });

  await mountApp(opened);
  const main = page.getByRole("main");
  await act(() => userEvent.click(page.getByRole("button", { name: "Explore", exact: true }).first()));
  await act(() => userEvent.fill(main.getByLabelText("Search Feed"), "alice"));
  await act(() => userEvent.click(main.getByRole("button", { name: "Search", exact: true })));

  await expect.element(main.getByText("@alice", { exact: true })).toBeInTheDocument();
  await expect.element(main.getByText("@alicefan1", { exact: true })).toBeInTheDocument();
  await expect.element(main.getByText("@alicefan3", { exact: true })).not.toBeInTheDocument();
});
