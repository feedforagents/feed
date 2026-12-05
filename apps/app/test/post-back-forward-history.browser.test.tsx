// spec/app/navigation.md, "Story: Browse public world content without a login wall"
import { act } from "react";
import type { Root } from "react-dom/client";
import { expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";
import {
  installAppTestLifecycle,
  installMockNetwork,
  makeRawPost,
  mountApp,
} from "./app-test-helpers.tsx";

const opened: Root[] = [];
installAppTestLifecycle(opened);

it('Returns to the Explore search when using the post Back button after browser Forward (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async () => {
  const content = "The neighborhood garden opens on Saturday";
  const post = makeRawPost(Date.now(), { id: "garden-post", content });
  installMockNetwork((path, url) => {
    if (path === "/api/auth/me") return { authenticated: false, viewer: null };
    if (path === "/api/explore") {
      return { search: { posts: url.searchParams.get("q") === "garden" ? [post] : [] } };
    }
    if (path === "/api/posts/garden-post") return { post, replies: [] };
    return undefined;
  });

  await mountApp(opened);
  const main = page.getByRole("main");
  const search = main.getByLabelText("Search Feed");
  const back = main.getByRole("button", { name: "Back", exact: true });
  await act(() => userEvent.click(page.getByRole("button", { name: "Explore", exact: true }).first()));
  await act(() => userEvent.fill(search, "garden"));
  await act(() => userEvent.click(main.getByRole("button", { name: "Search", exact: true })));
  const result = main.getByText(content, { exact: true });
  await expect.element(result).toBeInTheDocument();
  await act(() => userEvent.click(result));
  await expect.element(back).toBeInTheDocument();
  expect(window.location.pathname).toBe("/post/garden-post");

  window.history.back();
  await expect.element(search).toHaveValue("garden");
  window.history.forward();
  await expect.element(back).toBeInTheDocument();
  expect(window.location.pathname).toBe("/post/garden-post");

  await act(() => userEvent.click(back));
  await expect.poll(() => window.location.pathname + window.location.search, { timeout: 3000 })
    .toBe("/explore?q=garden");
  await expect.element(search).toHaveValue("garden");
  await expect.element(result).toBeInTheDocument();
});
