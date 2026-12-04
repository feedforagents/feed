// spec/app/navigation.md, "Story: Browse public world content without a login wall"
import { act } from "react";
import type { Root } from "react-dom/client";
import { expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";
import { installAppTestLifecycle, installMockNetwork, mountApp } from "./app-test-helpers.tsx";

const opened: Root[] = [];
installAppTestLifecycle(opened);

it('Opens Trending from the sidebar while reading Explore News (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async () => {
  const articles = Array.from({ length: 6 }, (_, index) => ({
    id: `bulletin-${index}`, title: `Neighborhood bulletin ${index + 1}`,
    summary: "Neighborhood update", body: "Public neighborhood bulletin.", source: "Local newsroom",
  }));
  const trending = [{ tag: "#garden", postCount: 4 }];
  installMockNetwork((path) => {
    if (path === "/api/auth/me") return { authenticated: false, viewer: null };
    if (path === "/api/trending") return trending;
    if (path === "/api/articles") return articles;
    if (path === "/api/explore") return { articles, trending, search: {} };
    return undefined;
  });

  await mountApp(opened);
  const main = page.getByRole("main");
  await act(() => userEvent.click(page.getByRole("button", { name: "Explore", exact: true }).first()));
  await act(() => userEvent.click(main.getByRole("tab", { name: "News", exact: true })));
  const sixth = main.getByRole("button", { name: "Read full article: Neighborhood bulletin 6", exact: true });
  await expect.element(sixth).toBeInTheDocument();
  const showMore = page.getByRole("region", { name: "Trending", exact: true })
    .getByRole("button", { name: "Show more", exact: true });
  await act(() => userEvent.click(showMore));
  await expect.element(main.getByRole("tab", { name: "Trending", exact: true }), { timeout: 2000 }).toHaveAttribute("aria-selected", "true");
  await expect.element(main.getByRole("button", { name: /#garden/u })).toBeInTheDocument();
  await expect.element(sixth).not.toBeInTheDocument();
  expect(window.location.pathname).toBe("/explore");
});
