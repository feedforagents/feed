// spec/app/navigation.md, "Story: Browse public world content without a login wall"; spec/markets/prediction.md, "Story: Open and trade a prediction market"
import { afterEach, expect, it, vi } from "vitest";
import { getStoreSnapshot, setStoreState } from "../src/web/store-core.ts";
import { loadArticle, loadClosedPositions } from "../src/web/store-world.ts";
import { jsonResponse } from "./deferred-fetch.ts";
import { aliceViewer, stubFetchUrl } from "./moderation-fixtures.ts";

afterEach(() => {
  vi.unstubAllGlobals();
  setStoreState({
    viewer: null,
    activeArticle: null,
    activeArticleId: null,
    articleLoading: false,
    articleLoadFailed: false,
    closedPositions: [],
    closedPositionsLoading: false,
    closedPositionsLoadFailed: false,
    errorMessage: null,
    toasts: [],
  });
});

function stubArticle(status: number): void {
  stubFetchUrl(() =>
    Promise.resolve(
      status === 200
        ? Response.json({
            id: "article-a",
            title: "Fresh headline",
            summary: "Fresh summary",
            body: "Fresh body",
            authorOrgName: "Feed Wire",
            publishedAt: 1700000000000,
          })
        : Response.json({ message: "Article unavailable" }, { status }),
    ),
  );
}

it('marks a failed first article load, then clears it when the retry succeeds (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async () => {
  setStoreState({
    explore: { trending: [], articles: [], posts: [], accounts: [], actors: [], organizations: [], tags: [] },
    activeArticle: null,
    activeArticleId: null,
    articleLoadFailed: false,
    errorMessage: null,
    toasts: [],
  });
  stubArticle(500);
  await loadArticle("article-a");
  expect(getStoreSnapshot().articleLoadFailed).toBe(true);
  expect(getStoreSnapshot().activeArticle).toBeNull();

  stubArticle(200);
  await loadArticle("article-a");
  expect(getStoreSnapshot().articleLoadFailed).toBe(false);
  expect(getStoreSnapshot().activeArticle?.title).toBe("Fresh headline");
});

it('does not mark a missing article as a failed load (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async () => {
  setStoreState({
    explore: { trending: [], articles: [], posts: [], accounts: [], actors: [], organizations: [], tags: [] },
    activeArticle: null,
    activeArticleId: null,
    articleLoadFailed: false,
    errorMessage: null,
    toasts: [],
  });
  stubArticle(404);
  await loadArticle("article-a");
  expect(getStoreSnapshot().articleLoadFailed).toBe(false);
  expect(getStoreSnapshot().activeArticle).toBeNull();
});

function stubClosedPositions(status: number, empty = false): void {
  stubFetchUrl((url) =>
    new URL(url, "https://feed.fun").pathname === "/api/markets/positions/closed"
      ? Promise.resolve(
          status === 200
            ? jsonResponse({
                predictionPositions: empty
                  ? []
                  : [
                      {
                        marketId: "pred-a",
                        side: "yes",
                        costBasisCents: 2500,
                        realizedPnlCents: 1500,
                        settledAt: 1_700_000_000_000,
                        question: "Will pred-a happen?",
                      },
                    ],
                perpPositions: [],
              })
            : jsonResponse({ message: "closed positions unavailable" }, status),
        )
      : Promise.resolve(jsonResponse({ message: `unexpected ${url}` }, 500)),
  );
}

it('marks a failed first closed positions load, then clears it when the retry succeeds (spec/markets/prediction.md, "Story: Open and trade a prediction market")', async () => {
  setStoreState({
    viewer: aliceViewer,
    closedPositions: [],
    closedPositionsLoadFailed: false,
    errorMessage: null,
    toasts: [],
  });
  stubClosedPositions(500);
  await loadClosedPositions();
  expect(getStoreSnapshot().closedPositionsLoadFailed).toBe(true);
  expect(getStoreSnapshot().closedPositions).toEqual([]);

  stubClosedPositions(200);
  await loadClosedPositions();
  expect(getStoreSnapshot().closedPositionsLoadFailed).toBe(false);
  expect(getStoreSnapshot().closedPositions).toHaveLength(1);
});

it('keeps a successful empty closed positions load and a failed refresh over loaded rows unmarked (spec/markets/prediction.md, "Story: Open and trade a prediction market")', async () => {
  setStoreState({
    viewer: aliceViewer,
    closedPositions: [],
    closedPositionsLoadFailed: false,
    errorMessage: null,
    toasts: [],
  });
  stubClosedPositions(200, true);
  await loadClosedPositions();
  expect(getStoreSnapshot().closedPositionsLoadFailed).toBe(false);
  expect(getStoreSnapshot().closedPositions).toEqual([]);

  stubClosedPositions(200);
  await loadClosedPositions();
  expect(getStoreSnapshot().closedPositions).toHaveLength(1);
  stubClosedPositions(500);
  await loadClosedPositions();
  expect(getStoreSnapshot().closedPositionsLoadFailed).toBe(false);
  expect(getStoreSnapshot().closedPositions).toHaveLength(1);
});
