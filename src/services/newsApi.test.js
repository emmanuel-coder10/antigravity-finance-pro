import test from "node:test";
import assert from "node:assert/strict";

const NOW = Date.UTC(2026, 4, 24, 18, 0, 0);

test("fetchLatestMarketNews keeps only last 7 days and prioritizes last 24h", async () => {
  globalThis.window = { location: { hostname: "127.0.0.1" } };

  const sixHoursAgo = Math.floor((NOW - 6 * 60 * 60 * 1000) / 1000);
  const twoDaysAgo = Math.floor((NOW - 2 * 24 * 60 * 60 * 1000) / 1000);
  const tenDaysAgo = Math.floor((NOW - 10 * 24 * 60 * 60 * 1000) / 1000);

  globalThis.fetch = async (url) => {
    if (String(url).includes("/api/yahoo-query1/v1/finance/search")) {
      return {
        ok: true,
        json: async () => ({
          news: [
            {
              title: "Latest Reuters story",
              publisher: "Reuters",
              link: "https://example.com/reuters-latest",
              providerPublishTime: sixHoursAgo,
            },
            {
              title: "Older Reuters story",
              publisher: "Reuters",
              link: "https://example.com/reuters-old",
              providerPublishTime: twoDaysAgo,
            },
            {
              title: "Too old story",
              publisher: "Reuters",
              link: "https://example.com/reuters-very-old",
              providerPublishTime: tenDaysAgo,
            },
          ],
        }),
      };
    }
    throw new Error(`Unexpected URL: ${url}`);
  };

  const realNow = Date.now;
  Date.now = () => NOW;
  const { fetchLatestMarketNews } = await import(`./newsApi.js?recent=${NOW}`);
  const result = await fetchLatestMarketNews({ symbol: "AAPL", isCrypto: false, maxItems: 10 });
  Date.now = realNow;

  assert.equal(result.items.length, 2);
  assert.equal(result.total24h, 1);
  assert.equal(result.items[0].title, "Latest Reuters story");
});

test("fetchLatestMarketNews falls back to non-trusted sources when trusted are unavailable", async () => {
  globalThis.window = { location: { hostname: "127.0.0.1" } };
  const sixHoursAgo = Math.floor((NOW - 6 * 60 * 60 * 1000) / 1000);

  globalThis.fetch = async () => ({
    ok: true,
    json: async () => ({
      news: [
        {
          title: "Community source update",
          publisher: "Crypto Blog Hub",
          link: "https://example.com/community-news",
          providerPublishTime: sixHoursAgo,
        },
      ],
    }),
  });

  const realNow = Date.now;
  Date.now = () => NOW;
  const { fetchLatestMarketNews } = await import(`./newsApi.js?fallback=${NOW}`);
  const result = await fetchLatestMarketNews({ symbol: "ETH-USD", isCrypto: true, maxItems: 10 });
  Date.now = realNow;

  assert.equal(result.items.length, 1);
  assert.equal(result.trustedOnly, false);
  assert.equal(result.items[0].publisher, "Crypto Blog Hub");
});
