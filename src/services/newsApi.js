const CORS_PROXIES = [
  (url) => `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`,
  (url) => `https://corsproxy.io/?${encodeURIComponent(url)}`,
  (url) => `https://thingproxy.freeboard.io/fetch/${url}`,
];

const TRUSTED_PUBLISHERS = new Set([
  "reuters",
  "bloomberg",
  "the wall street journal",
  "wsj",
  "financial times",
  "cnbc",
  "marketwatch",
  "investing.com",
  "cointelegraph",
  "coindesk",
  "yahoo finance",
  "barron's",
  "the motley fool",
  "seeking alpha",
]);

function isLocalYahooProxyAvailable() {
  if (typeof window === "undefined") {
    return false;
  }

  return ["localhost", "127.0.0.1"].includes(window.location.hostname);
}

async function fetchWithCORSProxy(targetUrl) {
  let lastError = null;

  for (const getProxyUrl of CORS_PROXIES) {
    try {
      const response = await fetch(getProxyUrl(targetUrl));
      if (response.ok) {
        return await response.json();
      }
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError || new Error("Could not fetch Yahoo news data");
}

async function fetchYahooSearchJson(query) {
  if (isLocalYahooProxyAvailable()) {
    const response = await fetch(`/api/yahoo-query1/v1/finance/search?q=${encodeURIComponent(query)}`);
    if (!response.ok) {
      throw new Error(`Yahoo local proxy failed with status ${response.status}`);
    }
    return await response.json();
  }

  return fetchWithCORSProxy(`https://query1.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(query)}`);
}

function normalizePublisherName(publisher) {
  return (publisher || "").trim();
}

function isTrustedPublisher(publisher) {
  const normalized = normalizePublisherName(publisher).toLowerCase();
  if (!normalized) return false;
  for (const trusted of TRUSTED_PUBLISHERS) {
    if (normalized.includes(trusted)) {
      return true;
    }
  }
  return false;
}

function normalizeSearchTerms(symbol, isCrypto) {
  const base = symbol.toUpperCase().replace("-USD", "");
  if (isCrypto) {
    return [`${base}-USD`, base, `${base} crypto`];
  }
  return [base];
}

function uniqueByCanonicalUrl(items) {
  const seen = new Set();
  const result = [];

  for (const item of items) {
    const key = item.url?.split("?")[0] || `${item.title}|${item.publisher}|${item.publishedAt}`;
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(item);
  }

  return result;
}

function mapYahooNewsItems(rawItems) {
  return rawItems
    .map((item) => {
      const url = item?.link || item?.url || "";
      const title = item?.title || "";
      const publisher = item?.publisher || "";
      const providerPublishTime = Number(item?.providerPublishTime || 0);

      if (!url || !title || !providerPublishTime) {
        return null;
      }

      return {
        title,
        publisher: normalizePublisherName(publisher) || "Fuente financiera",
        url,
        publishedAt: providerPublishTime * 1000,
      };
    })
    .filter(Boolean);
}

export async function fetchLatestMarketNews({ symbol, isCrypto, maxItems = 10 }) {
  const queries = normalizeSearchTerms(symbol, isCrypto);
  const now = Date.now();
  const sevenDaysAgo = now - 7 * 24 * 60 * 60 * 1000;
  const twentyFourHoursAgo = now - 24 * 60 * 60 * 1000;

  try {
    const responses = await Promise.all(queries.map((query) => fetchYahooSearchJson(query)));
    const allRawNews = responses.flatMap((payload) => payload?.news || []);
    const mapped = mapYahooNewsItems(allRawNews);

    const recent = mapped.filter((item) => item.publishedAt >= sevenDaysAgo);
    const trusted = recent.filter((item) => isTrustedPublisher(item.publisher));
    const baseline = trusted.length > 0 ? trusted : recent;

    const sorted = baseline.sort((a, b) => b.publishedAt - a.publishedAt);
    const within24h = sorted.filter((item) => item.publishedAt >= twentyFourHoursAgo);
    const within7d = sorted.filter((item) => item.publishedAt < twentyFourHoursAgo);

    const combined = uniqueByCanonicalUrl([...within24h, ...within7d]).slice(0, maxItems);

    return {
      items: combined,
      total24h: within24h.length,
      trustedOnly: trusted.length > 0,
    };
  } catch (error) {
    console.warn("Failed to fetch latest market news:", error);
    return {
      items: [],
      total24h: 0,
      trustedOnly: true,
    };
  }
}
