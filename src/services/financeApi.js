// Financial services module - Antigravity Finance Pro
// Uses current FMP stable APIs, Yahoo Finance as fallback, and local fallback data.

const MOCK_DATA = {
  AAPL: {
    symbol: "AAPL",
    name: "Apple Inc.",
    price: 189.84,
    change: 2.14,
    changePercent: 1.14,
    isCrypto: false,
    metrics: {
      eps: 6.43,
      bookValuePerShare: 4.85,
      freeCashFlowPerShare: 6.5,
      dividendPerShare: 1.0,
      growthRate: 8.5,
      discountRate: 8.0,
      targetPE: 28.5,
      targetPB: 35.0,
      dividendGrowthRate: 5.5,
      riskFreeRate: 4.2,
      beta: 1.12,
      peRatio: 29.5,
      pbRatio: 39.1,
      marketCap: 2980000000000,
      volume: 51200000,
      sector: "Tecnologia",
      industry: "Electronica de Consumo",
      summary:
        "Apple Inc. disena, fabrica y comercializa telefonos inteligentes, computadoras personales, tabletas, dispositivos portatiles y accesorios.",
    },
  },
  MSFT: {
    symbol: "MSFT",
    name: "Microsoft Corporation",
    price: 421.9,
    change: -3.45,
    changePercent: -0.81,
    isCrypto: false,
    metrics: {
      eps: 11.8,
      bookValuePerShare: 35.6,
      freeCashFlowPerShare: 9.85,
      dividendPerShare: 3.0,
      growthRate: 12.0,
      discountRate: 7.5,
      targetPE: 32.0,
      targetPB: 11.5,
      dividendGrowthRate: 8.0,
      riskFreeRate: 4.2,
      beta: 0.9,
      peRatio: 35.7,
      pbRatio: 11.8,
      marketCap: 3140000000000,
      volume: 22800000,
      sector: "Tecnologia",
      industry: "Software de Aplicacion",
      summary:
        "Microsoft Corporation desarrolla, licencia y respalda una amplia gama de productos y servicios de software.",
    },
  },
  TSLA: {
    symbol: "TSLA",
    name: "Tesla, Inc.",
    price: 174.6,
    change: 5.2,
    changePercent: 3.07,
    isCrypto: false,
    metrics: {
      eps: 3.12,
      bookValuePerShare: 21.3,
      freeCashFlowPerShare: 1.55,
      dividendPerShare: 0.0,
      growthRate: 15.0,
      discountRate: 9.5,
      targetPE: 48.0,
      targetPB: 8.5,
      dividendGrowthRate: 0.0,
      riskFreeRate: 4.2,
      beta: 1.6,
      peRatio: 55.9,
      pbRatio: 8.2,
      marketCap: 552000000000,
      volume: 86500000,
      sector: "Bienes de Consumo",
      industry: "Automoviles y Autopartes",
      summary:
        "Tesla, Inc. disena, desarrolla, fabrica, arrienda y vende vehiculos totalmente electricos y sistemas de energia.",
    },
  },
  NVDA: {
    symbol: "NVDA",
    name: "NVIDIA Corporation",
    price: 948.79,
    change: 18.25,
    changePercent: 1.96,
    isCrypto: false,
    metrics: {
      eps: 12.8,
      bookValuePerShare: 19.45,
      freeCashFlowPerShare: 14.5,
      dividendPerShare: 0.16,
      growthRate: 26.0,
      discountRate: 9.0,
      targetPE: 42.0,
      targetPB: 28.0,
      dividendGrowthRate: 12.0,
      riskFreeRate: 4.2,
      beta: 1.75,
      peRatio: 74.1,
      pbRatio: 48.7,
      marketCap: 2370000000000,
      volume: 48900000,
      sector: "Tecnologia",
      industry: "Semiconductores",
      summary:
        "NVIDIA Corporation proporciona soluciones graficas, de computacion y redes en todo el mundo.",
    },
  },
  BTC: {
    symbol: "BTC-USD",
    name: "Bitcoin",
    price: 67450.0,
    change: 450.0,
    changePercent: 0.67,
    isCrypto: true,
    metrics: {
      marketCap: 1320000000000,
      volume: 28400000000,
      summary:
        "Bitcoin es la primera criptomoneda descentralizada de igual a igual, pensada como dinero digital y reserva de valor.",
      activeAddresses: 920000,
      miningCost: 48500,
      stockToFlow: 56.4,
      nvtRatio: 42.0,
    },
  },
  ETH: {
    symbol: "ETH-USD",
    name: "Ethereum",
    price: 3520.0,
    change: -12.4,
    changePercent: -0.35,
    isCrypto: true,
    metrics: {
      marketCap: 422000000000,
      volume: 14600000000,
      summary:
        "Ethereum es una plataforma descentralizada basada en blockchain que habilita contratos inteligentes y dApps.",
      activeAddresses: 410000,
      miningCost: 1950,
      stockToFlow: 35.2,
      nvtRatio: 28.5,
    },
  },
};

const GLOBAL_MARKET_SNAPSHOTS = [
  { name: "S&P 500", symbol: "^GSPC", fallbackPrice: 5304.72, fallbackChange: 0.7 },
  { name: "NASDAQ", symbol: "^IXIC", fallbackPrice: 18808.35, fallbackChange: 1.1 },
  { name: "Dow Jones", symbol: "^DJI", fallbackPrice: 39069.59, fallbackChange: 0.01 },
  { name: "Oro", symbol: "GC=F", fallbackPrice: 233.15, fallbackChange: -1.24 },
];

const NAME_SYMBOL_ALIASES = {
  NIKE: "NKE",
  TENCENT: "TCEHY",
  ALIBABA: "BABA",
  GOOGLE: "GOOGL",
  ALPHABET: "GOOGL",
  FACEBOOK: "META",
  META: "META",
  AMAZON: "AMZN",
  MICROSOFT: "MSFT",
  NVIDIA: "NVDA",
  TESLA: "TSLA",
};

const CRYPTO_ALIASES = {
  BITCOIN: "BTC-USD",
  BTC: "BTC-USD",
  ETHEREUM: "ETH-USD",
  ETH: "ETH-USD",
  SOLANA: "SOL-USD",
  SOL: "SOL-USD",
  RIPPLE: "XRP-USD",
  XRP: "XRP-USD",
  CARDANO: "ADA-USD",
  ADA: "ADA-USD",
  DOGECOIN: "DOGE-USD",
  DOGE: "DOGE-USD",
  BINANCE: "BNB-USD",
  BNB: "BNB-USD",
  LITECOIN: "LTC-USD",
  LTC: "LTC-USD",
};

const CORS_PROXIES = [
  (url) => `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`,
  (url) => `https://corsproxy.io/?${encodeURIComponent(url)}`,
  (url) => `https://thingproxy.freeboard.io/fetch/${url}`,
];

async function fetchWithCORSProxy(targetUrl) {
  let lastError = null;
  for (const getProxyUrl of CORS_PROXIES) {
    try {
      const proxiedUrl = getProxyUrl(targetUrl);
      const res = await fetch(proxiedUrl);
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {
      lastError = e;
    }
  }
  throw lastError || new Error("Failed to fetch through CORS proxies");
}

function isLocalYahooProxyAvailable() {
  if (typeof window === "undefined") {
    return false;
  }

  return ["localhost", "127.0.0.1"].includes(window.location.hostname);
}

async function fetchYahooJson({ query1Path, query2Path }) {
  if (isLocalYahooProxyAvailable()) {
    const proxyPath = query1Path
      ? `/api/yahoo-query1${query1Path}`
      : `/api/yahoo-query2${query2Path}`;

    const response = await fetch(proxyPath);
    if (!response.ok) {
      throw new Error(`Yahoo proxy request failed with status ${response.status}`);
    }

    return await response.json();
  }

  const targetUrl = query1Path
    ? `https://query1.finance.yahoo.com${query1Path}`
    : `https://query2.finance.yahoo.com${query2Path}`;

  return await fetchWithCORSProxy(targetUrl);
}

async function fetchYahooChartQuote(symbol) {
  const response = await fetchYahooJson({
    query1Path: `/v8/finance/chart/${encodeURIComponent(symbol)}?interval=1d&range=5d`,
  });

  return response?.chart?.result?.[0]?.meta || null;
}

function isLikelyTicker(rawInput) {
  // Inputs like "BITCOIN" or "ETHEREUM" are names, not tickers.
  if (/^[A-Z]+$/.test(rawInput) && rawInput.length > 5) {
    return false;
  }

  return /^[A-Z0-9.^=-]{1,10}$/.test(rawInput);
}

function normalizeSearchKey(rawInput) {
  return rawInput
    .trim()
    .toUpperCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function scoreYahooSearchCandidate(quote) {
  const exchange = quote?.exchange?.toUpperCase();
  const type = quote?.quoteType?.toUpperCase();
  let score = 0;

  if (type === "CRYPTOCURRENCY") score += 140;
  if (type === "ETF") score += 120;
  if (type === "EQUITY") score += 100;
  if (["NMS", "NGM", "NCM", "NYQ", "PCX", "ASE", "BTS", "BZX"].includes(exchange)) score += 90;
  if (["PNK", "HKG", "AMS", "TOR"].includes(exchange)) score += 50;
  if (quote?.isYahooFinance) score += 10;

  return score;
}

export async function resolveRequestedSymbol(rawInput) {
  const trimmed = rawInput.trim();
  const upperInput = trimmed.toUpperCase();

  if (!trimmed) {
    return { symbol: upperInput || trimmed };
  }

  const alias = NAME_SYMBOL_ALIASES[normalizeSearchKey(trimmed)];
  if (alias) {
    return { symbol: alias };
  }

  const cryptoAlias = CRYPTO_ALIASES[normalizeSearchKey(trimmed)];
  if (cryptoAlias) {
    return { symbol: cryptoAlias, exchangeHint: "CRYPTO" };
  }

  if (isLikelyTicker(upperInput)) {
    return { symbol: upperInput };
  }

  try {
    const searchData = await fetchYahooJson({
      query1Path: `/v1/finance/search?q=${encodeURIComponent(trimmed)}`,
    });

    const quotes = (searchData?.quotes || [])
      .filter((quote) => quote?.symbol && quote?.quoteType && quote.quoteType !== "INDEX")
      .sort((a, b) => scoreYahooSearchCandidate(b) - scoreYahooSearchCandidate(a));

    if (quotes.length > 0) {
      return {
        symbol: quotes[0].symbol.toUpperCase(),
        exchangeHint: quotes[0].exchange,
      };
    }
  } catch (error) {
    console.warn("Yahoo symbol search failed, using raw input:", error);
  }

  return { symbol: upperInput };
}

function getFmpApiKey() {
  return import.meta.env?.VITE_FMP_API_KEY || localStorage.getItem("fmp_api_key");
}

function normalizeSymbol(rawSymbol) {
  const original = rawSymbol.trim().toUpperCase();
  const cleanSymbol = original.replace("-USD", "");
  const isCryptoSymbol =
    cleanSymbol === "BTC" ||
    cleanSymbol === "ETH" ||
    original.includes("USD") ||
    original.includes("USDT");

  return {
    cleanSymbol,
    isCryptoSymbol,
    uiSymbol: isCryptoSymbol ? `${cleanSymbol}-USD` : cleanSymbol,
    fmpSymbol: isCryptoSymbol ? `${cleanSymbol}USD` : cleanSymbol,
  };
}

function formatSnapshotPrice(value) {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

function formatSnapshotChange(value) {
  const prefix = value >= 0 ? "+" : "";
  return `${prefix}${value.toFixed(2)}%`;
}

function buildFallbackGlobalSnapshots() {
  return GLOBAL_MARKET_SNAPSHOTS.map((market) => ({
    name: market.name,
    symbol: market.symbol,
    price: formatSnapshotPrice(market.fallbackPrice),
    change: formatSnapshotChange(market.fallbackChange),
  }));
}

function buildDataSourceMeta({ quoteSource, fundamentalsSource, isCrypto }) {
  if (quoteSource === "mock" || (!quoteSource && !fundamentalsSource)) {
    return {
      label: "Mock",
      detail: "Datos de respaldo locales",
      tone: "fallback",
    };
  }

  if (isCrypto) {
    if (quoteSource === "fmp") {
      return {
        label: "FMP",
        detail: "Precio en tiempo real desde Financial Modeling Prep",
        tone: "live",
      };
    }

    if (quoteSource === "yahoo") {
      return {
        label: "Yahoo Finance",
        detail: "Precio en tiempo real desde Yahoo Finance",
        tone: "secondary",
      };
    }
  }

  if (quoteSource === "fmp" && fundamentalsSource === "fmp") {
    return {
      label: "FMP",
      detail: "Precio y fundamentales desde Financial Modeling Prep",
      tone: "live",
    };
  }

  if (quoteSource === "yahoo" && fundamentalsSource === "yahoo") {
    return {
      label: "Yahoo Finance",
      detail: "Precio y fundamentales desde Yahoo Finance",
      tone: "secondary",
    };
  }

  if (quoteSource === "fmp" && fundamentalsSource === "yahoo") {
    return {
      label: "FMP + Yahoo",
      detail: "Precio desde FMP y fundamentales desde Yahoo Finance",
      tone: "mixed",
    };
  }

  if (quoteSource === "yahoo" && fundamentalsSource === "fmp") {
    return {
      label: "Yahoo + FMP",
      detail: "Precio desde Yahoo Finance y fundamentales desde FMP",
      tone: "mixed",
    };
  }

  return {
    label: "Mercado",
    detail: "Datos financieros combinados",
    tone: "secondary",
  };
}

export async function fetchGlobalMarketSnapshots() {
  try {
    const snapshots = await Promise.all(
      GLOBAL_MARKET_SNAPSHOTS.map(async (market) => {
        const response = await fetchYahooJson({
          query1Path: `/v8/finance/chart/${encodeURIComponent(market.symbol)}?interval=1d&range=5d`,
        });
        const meta = response?.chart?.result?.[0]?.meta;
        const price = meta?.regularMarketPrice;
        const previousClose = meta?.chartPreviousClose;

        if (typeof price === "number" && typeof previousClose === "number" && previousClose !== 0) {
          const changePercent = ((price - previousClose) / previousClose) * 100;
          return {
            name: market.name,
            symbol: market.symbol,
            price: formatSnapshotPrice(price),
            change: formatSnapshotChange(changePercent),
          };
        }

        return {
          name: market.name,
          symbol: market.symbol,
          price: formatSnapshotPrice(market.fallbackPrice),
          change: formatSnapshotChange(market.fallbackChange),
        };
      })
    );

    return snapshots;
  } catch (error) {
    console.warn("Yahoo Finance market snapshots failed, using fallback data:", error);
    return buildFallbackGlobalSnapshots();
  }
}

function buildStockPayload(liveQuote, fundamentals, localData, dataSource) {
  return {
    symbol: liveQuote.symbol,
    name: liveQuote.name,
    price: liveQuote.price,
    change: liveQuote.change,
    changePercent: liveQuote.changePercent,
    isCrypto: false,
    exchange: liveQuote.exchange || fundamentals.exchange || "NASDAQ",
    dataSource,
    metrics: {
      eps: fundamentals.eps ? parseFloat(fundamentals.eps.toFixed(2)) : 0,
      bookValuePerShare: fundamentals.bookValuePerShare
        ? parseFloat(fundamentals.bookValuePerShare.toFixed(2))
        : 0,
      freeCashFlowPerShare: fundamentals.freeCashFlowPerShare
        ? parseFloat(fundamentals.freeCashFlowPerShare.toFixed(2))
        : 0,
      dividendPerShare: fundamentals.dividendPerShare
        ? parseFloat(fundamentals.dividendPerShare.toFixed(2))
        : 0,
      growthRate: localData?.metrics?.growthRate || 10.0,
      discountRate: localData?.metrics?.discountRate || 8.5,
      targetPE: fundamentals.peRatio ? parseFloat(fundamentals.peRatio.toFixed(1)) : 20,
      targetPB: fundamentals.pbRatio ? parseFloat(fundamentals.pbRatio.toFixed(1)) : 3.5,
      dividendGrowthRate: fundamentals.dividendPerShare > 0 ? 6.0 : 0.0,
      riskFreeRate: 4.2,
      beta: fundamentals.beta || liveQuote.beta,
      peRatio: fundamentals.peRatio ? parseFloat(fundamentals.peRatio.toFixed(1)) : 20,
      pbRatio: fundamentals.pbRatio ? parseFloat(fundamentals.pbRatio.toFixed(1)) : 3.5,
      marketCap: liveQuote.marketCap,
      volume: liveQuote.volume,
      sector: fundamentals.sector || localData?.metrics?.sector || "Varios",
      industry: fundamentals.industry || localData?.metrics?.industry || "Varios",
      summary: fundamentals.summary || localData?.metrics?.summary || "Sin resumen disponible.",
    },
  };
}

function buildCryptoPayload(liveQuote, localData, dataSource) {
  return {
    symbol: liveQuote.symbol,
    name: liveQuote.name,
    price: liveQuote.price,
    change: liveQuote.change,
    changePercent: liveQuote.changePercent,
    isCrypto: true,
    dataSource,
    metrics: {
      marketCap: liveQuote.marketCap,
      volume: liveQuote.volume,
      summary:
        localData?.metrics?.summary || `${liveQuote.name} es un activo criptografico global.`,
      activeAddresses: localData?.metrics?.activeAddresses || 120000,
      miningCost: localData?.metrics?.miningCost || liveQuote.price * 0.72,
      stockToFlow: localData?.metrics?.stockToFlow || 35.0,
      nvtRatio: localData?.metrics?.nvtRatio || 30.0,
    },
  };
}

function buildFallbackFundamentals(liveQuote, localData) {
  const price = liveQuote?.price || localData?.price || 0;
  const fallbackPe = localData?.metrics?.peRatio || 20;
  const fallbackPb = localData?.metrics?.pbRatio || 3.5;
  const fallbackEps =
    localData?.metrics?.eps || (price > 0 && fallbackPe > 0 ? price / fallbackPe : 0);
  const fallbackBookValue =
    localData?.metrics?.bookValuePerShare || (price > 0 && fallbackPb > 0 ? price / fallbackPb : 0);

  return {
    eps: parseFloat(fallbackEps.toFixed(2)),
    bookValuePerShare: parseFloat(fallbackBookValue.toFixed(2)),
    freeCashFlowPerShare: parseFloat((localData?.metrics?.freeCashFlowPerShare || fallbackEps * 0.9 || 0).toFixed(2)),
    dividendPerShare: parseFloat((localData?.metrics?.dividendPerShare || 0).toFixed(2)),
    peRatio: parseFloat(fallbackPe.toFixed(1)),
    pbRatio: parseFloat(fallbackPb.toFixed(1)),
    sector: localData?.metrics?.sector || "Varios",
    industry: localData?.metrics?.industry || "Varios",
    exchange: liveQuote?.exchange || "NASDAQ",
    summary: localData?.metrics?.summary || `${liveQuote?.name || "Este activo"} cotiza actualmente en mercado público.`,
    beta: localData?.metrics?.beta || liveQuote?.beta || 1.0,
  };
}

export async function fetchFinancialData(symbol) {
  const resolvedRequest = await resolveRequestedSymbol(symbol);
  const { cleanSymbol, isCryptoSymbol, uiSymbol, fmpSymbol } = normalizeSymbol(resolvedRequest.symbol);
  const localData = MOCK_DATA[cleanSymbol];
  const fmpApiKey = getFmpApiKey();

  let liveQuote = null;
  let fundamentals = null;
  let quoteSource = null;
  let fundamentalsSource = null;

  if (fmpApiKey) {
    try {
      const quoteRes = await fetch(
        `https://financialmodelingprep.com/stable/quote?symbol=${fmpSymbol}&apikey=${fmpApiKey}`
      );

      if (quoteRes.ok) {
        const quoteData = await quoteRes.json();
        const quote = Array.isArray(quoteData) ? quoteData[0] : quoteData;

        if (quote?.price) {
          liveQuote = {
            symbol: uiSymbol,
            name: quote.name || localData?.name || cleanSymbol,
            price: quote.price,
            change: parseFloat((quote.change || 0).toFixed(2)),
            changePercent: parseFloat((quote.changePercentage || 0).toFixed(2)),
            isCrypto: isCryptoSymbol,
            exchange: quote.exchange || resolvedRequest.exchangeHint,
            marketCap: quote.marketCap || localData?.metrics?.marketCap || 0,
            volume: quote.volume || localData?.metrics?.volume || 0,
            beta: localData?.metrics?.beta || 1.0,
          };
          quoteSource = "fmp";
        }
      }

      if (!isCryptoSymbol) {
        const [profileRes, metricsRes] = await Promise.all([
          fetch(
            `https://financialmodelingprep.com/stable/profile?symbol=${cleanSymbol}&apikey=${fmpApiKey}`
          ),
          fetch(
            `https://financialmodelingprep.com/stable/key-metrics-ttm?symbol=${cleanSymbol}&apikey=${fmpApiKey}`
          ),
        ]);

        if (profileRes.ok && metricsRes.ok) {
          const profileData = await profileRes.json();
          const metricsData = await metricsRes.json();
          const profile = Array.isArray(profileData) ? profileData[0] : profileData;
          const metric = Array.isArray(metricsData) ? metricsData[0] : metricsData;

          if (profile) {
            const eps = metric?.netIncomePerShareTTM || profile.eps || localData?.metrics?.eps || 0;
            const bookValuePerShare =
              metric?.bookValuePerShareTTM || localData?.metrics?.bookValuePerShare || 0;
            const freeCashFlowPerShare =
              metric?.freeCashFlowPerShareTTM || localData?.metrics?.freeCashFlowPerShare || eps * 0.9;
            const dividendPerShare = profile.lastDividend || localData?.metrics?.dividendPerShare || 0;
            const peRatio = metric?.peRatioTTM || localData?.metrics?.peRatio || 20;
            const pbRatio = metric?.pbRatioTTM || localData?.metrics?.pbRatio || 3.5;

            fundamentals = {
              eps: parseFloat(eps.toFixed(2)),
              bookValuePerShare: parseFloat(bookValuePerShare.toFixed(2)),
              freeCashFlowPerShare: parseFloat(freeCashFlowPerShare.toFixed(2)),
              dividendPerShare: parseFloat(dividendPerShare.toFixed(2)),
              peRatio: parseFloat(peRatio.toFixed(1)),
              pbRatio: parseFloat(pbRatio.toFixed(1)),
              sector: profile.sector,
              industry: profile.industry,
              exchange: profile.exchange,
              summary: profile.description,
              beta: profile.beta || liveQuote?.beta || localData?.metrics?.beta || 1.0,
            };
            fundamentalsSource = "fmp";

            if (liveQuote) {
              liveQuote.name = profile.companyName || liveQuote.name;
              liveQuote.beta = profile.beta || liveQuote.beta;
            }
          }
        }
      }
    } catch (e) {
      console.warn("FMP stable data fetch failed, falling back to Yahoo/local data:", e);
    }
  }

  const needsYahooFallback = !liveQuote || (!fundamentals && !isCryptoSymbol);
  if (needsYahooFallback) {
    try {
      if (!liveQuote) {
        const chartMeta = await fetchYahooChartQuote(uiSymbol);
        const chartPrice = chartMeta?.regularMarketPrice;
        const previousClose = chartMeta?.chartPreviousClose;

        if (typeof chartPrice === "number" && typeof previousClose === "number") {
          const change = chartPrice - previousClose;
          const changePercent = previousClose !== 0 ? (change / previousClose) * 100 : 0;

          liveQuote = {
            symbol: uiSymbol,
            name: chartMeta?.longName || chartMeta?.shortName || localData?.name || cleanSymbol,
            price: chartPrice,
            change: parseFloat(change.toFixed(2)),
            changePercent: parseFloat(changePercent.toFixed(2)),
            isCrypto: isCryptoSymbol,
            exchange: chartMeta?.exchangeName || resolvedRequest.exchangeHint || liveQuote?.exchange,
            marketCap: chartMeta?.marketCap || localData?.metrics?.marketCap || 0,
            volume: chartMeta?.regularMarketVolume || localData?.metrics?.volume || 0,
            beta: localData?.metrics?.beta || 1.0,
          };
          quoteSource = "yahoo";
        }
      }

      const cacheBuster = `&_cb=${Date.now()}`;
      const resData = await fetchYahooJson({
        query2Path: `/v10/finance/quoteSummary/${uiSymbol}?modules=financialData,defaultKeyStatistics,summaryDetail,price${cacheBuster}`,
      });
      const quoteSummary = resData?.quoteSummary?.result?.[0];

      if (quoteSummary && !liveQuote) {
        const priceModule = quoteSummary.price || {};
        const financialModule = quoteSummary.financialData || {};
        const keyStatsModule = quoteSummary.defaultKeyStatistics || {};
        const summaryDetailModule = quoteSummary.summaryDetail || {};

        const currentPrice =
          priceModule.regularMarketPrice?.raw || priceModule.preMarketPrice?.raw || 0;
        const change = priceModule.regularMarketChange?.raw || 0;
        const changePercent = (priceModule.regularMarketChangePercent?.raw * 100) || 0;

        liveQuote = {
          symbol: uiSymbol,
          name: priceModule.longName || priceModule.shortName || cleanSymbol,
          price: currentPrice,
          change: parseFloat(change.toFixed(2)),
          changePercent: parseFloat(changePercent.toFixed(2)),
          isCrypto: isCryptoSymbol,
          exchange: liveQuote?.exchange || resolvedRequest.exchangeHint,
          marketCap: summaryDetailModule.marketCap?.raw || 0,
          volume: summaryDetailModule.volume24Hr?.raw || summaryDetailModule.volume?.raw || 0,
          beta: keyStatsModule.beta?.raw || 1.0,
        };
        quoteSource = "yahoo";
      }

      if (quoteSummary && !fundamentals && !isCryptoSymbol) {
        const priceModule = quoteSummary.price || {};
        const financialModule = quoteSummary.financialData || {};
        const keyStatsModule = quoteSummary.defaultKeyStatistics || {};
        const summaryDetailModule = quoteSummary.summaryDetail || {};

        const currentPrice =
          priceModule.regularMarketPrice?.raw || priceModule.preMarketPrice?.raw || 0;

        fundamentals = {
          eps:
            keyStatsModule.trailingEps?.raw ||
            currentPrice / (summaryDetailModule.trailingPE?.raw || 15),
          bookValuePerShare:
            keyStatsModule.bookValue?.raw ||
            currentPrice / (keyStatsModule.priceToBook?.raw || 3),
          freeCashFlowPerShare: 0,
          dividendPerShare:
            summaryDetailModule.dividendRate?.raw ||
            summaryDetailModule.trailingAnnualDividendRate?.raw ||
            0,
          peRatio: summaryDetailModule.trailingPE?.raw || 20,
          pbRatio: keyStatsModule.priceToBook?.raw || 3.5,
          exchange: liveQuote?.exchange || resolvedRequest.exchangeHint,
          summary:
            localData?.metrics?.summary ||
            `${priceModule.longName || cleanSymbol} es un activo financiero internacional.`,
          beta: keyStatsModule.beta?.raw || 1.0,
        };
        fundamentalsSource = "yahoo";

        const totalCashFlow =
          financialModule.freeCashflow?.raw || financialModule.operatingCashflow?.raw || 0;
        const sharesOutstanding = keyStatsModule.sharesOutstanding?.raw || 1;
        fundamentals.freeCashFlowPerShare =
          totalCashFlow > 0 ? totalCashFlow / sharesOutstanding : fundamentals.eps * 0.9;
      }
    } catch (e) {
      console.warn("Yahoo Finance live quote fetch failed, falling back to local data:", e);
    }
  }

  if (liveQuote && !fundamentals && !isCryptoSymbol) {
    fundamentals = buildFallbackFundamentals(liveQuote, localData);
    fundamentalsSource = fundamentalsSource || quoteSource || "mock";
  }

  if (liveQuote && fundamentals) {
    return buildStockPayload(
      liveQuote,
      fundamentals,
      localData,
      buildDataSourceMeta({ quoteSource, fundamentalsSource, isCrypto: false })
    );
  }

  if (liveQuote && isCryptoSymbol) {
    return buildCryptoPayload(
      liveQuote,
      localData,
      buildDataSourceMeta({ quoteSource, fundamentalsSource, isCrypto: true })
    );
  }

  if (localData) {
    return {
      ...JSON.parse(JSON.stringify(localData)),
      dataSource: buildDataSourceMeta({ quoteSource: "mock", fundamentalsSource: "mock", isCrypto: isCryptoSymbol }),
    };
  }

  return {
    symbol: uiSymbol,
    name: `${cleanSymbol} Corp`,
    price: 150.0,
    change: 0.5,
    changePercent: 0.33,
    isCrypto: isCryptoSymbol,
    exchange: "NASDAQ",
    dataSource: buildDataSourceMeta({ quoteSource: "mock", fundamentalsSource: "mock", isCrypto: isCryptoSymbol }),
    metrics: isCryptoSymbol
      ? {
          marketCap: 15000000000,
          volume: 120000000,
          summary: `${cleanSymbol} es un activo criptografico descentralizado negociado en exchanges globales.`,
          activeAddresses: 120000,
          miningCost: 110.0,
          stockToFlow: 25.0,
          nvtRatio: 30.0,
        }
      : {
          eps: 5.0,
          bookValuePerShare: 35.0,
          freeCashFlowPerShare: 4.8,
          dividendPerShare: 1.5,
          growthRate: 8.0,
          discountRate: 8.5,
          targetPE: 18.0,
          targetPB: 2.5,
          dividendGrowthRate: 5.0,
          riskFreeRate: 4.2,
          beta: 1.0,
          peRatio: 30.0,
          pbRatio: 4.2,
          marketCap: 15000000000,
          volume: 1200000,
          sector: "Servicios Financieros",
          industry: "Banca Temprana",
          summary:
            `${cleanSymbol} es una empresa publica dedicada a operaciones comerciales globales en el sector financiero y de servicios.`,
        },
  };
}

// Stock valuation models
export function calculateStockFairValue(metrics, price) {
  const {
    eps,
    bookValuePerShare,
    freeCashFlowPerShare,
    dividendPerShare,
    growthRate,
    discountRate,
    targetPE,
    targetPB,
    dividendGrowthRate,
    riskFreeRate
  } = metrics;

  const results = [];
  
  try {
    const g = growthRate / 100;
    const d = discountRate / 100;
    const termG = 0.03;
    
    const cashFlows = [];
    const discountedCashFlows = [];
    let currentFCF = freeCashFlowPerShare;
    
    for (let t = 1; t <= 5; t++) {
      currentFCF = currentFCF * (1 + g);
      cashFlows.push(currentFCF);
      discountedCashFlows.push(currentFCF / Math.pow(1 + d, t));
    }
    
    const terminalValue = (cashFlows[4] * (1 + termG)) / (d - termG);
    const discountedTerminalValue = terminalValue / Math.pow(1 + d, 5);
    const dcfVal = discountedCashFlows.reduce((a, b) => a + b, 0) + discountedTerminalValue;
    
    results.push({
      name: "Flujos de Caja Descontados (DCF)",
      description: "Basado en el valor presente de los flujos de efectivo proyectados a 5 anos.",
      value: parseFloat(dcfVal.toFixed(2)),
      weight: 0.35,
      params: { growthRate, discountRate }
    });
  } catch (e) {
    console.error("DCF Model error: ", e);
  }

  try {
    const g = growthRate;
    const y = riskFreeRate || 4.2;
    const grahamVal = (eps * (8.5 + 2 * g) * 4.4) / y;
    
    results.push({
      name: "Formula de Benjamin Graham",
      description: "Valora la accion combinando EPS y la tasa de crecimiento esperada frente a bonos AAA.",
      value: parseFloat(Math.max(0, grahamVal).toFixed(2)),
      weight: 0.20,
      params: { growthRate, riskFreeRate }
    });
  } catch (e) {
    console.error("Graham Formula error: ", e);
  }

  try {
    const peVal = eps * targetPE;
    results.push({
      name: "Multiplos P/E (PER)",
      description: "Basado en multiplicar las ganancias actuales por un multiplo P/E objetivo.",
      value: parseFloat(peVal.toFixed(2)),
      weight: 0.20,
      params: { targetPE }
    });
  } catch (e) {
    console.error("PER Multiples error: ", e);
  }

  try {
    const pbVal = bookValuePerShare * targetPB;
    results.push({
      name: "Multiplos P/B (Libro)",
      description: "Basado en multiplicar el valor en libros por un multiplo P/B objetivo.",
      value: parseFloat(pbVal.toFixed(2)),
      weight: 0.15,
      params: { targetPB }
    });
  } catch (e) {
    console.error("PBR Multiples error: ", e);
  }

  try {
    if (dividendPerShare > 0) {
      const gDiv = dividendGrowthRate / 100;
      const d = discountRate / 100;
      const adjustedD = d <= gDiv ? gDiv + 0.02 : d;
      
      const ddmVal = (dividendPerShare * (1 + gDiv)) / (adjustedD - gDiv);
      results.push({
        name: "Modelo de Descuento de Dividendos (DDM)",
        description: "Valora la accion segun el valor presente de sus dividendos futuros.",
        value: parseFloat(ddmVal.toFixed(2)),
        weight: 0.10,
        params: { dividendGrowthRate, discountRate }
      });
    } else {
      results.push({
        name: "Modelo de Dividendos (DDM)",
        description: "No aplicable: esta empresa no distribuye dividendos actualmente.",
        value: 0,
        weight: 0,
        disabled: true,
        params: { dividendGrowthRate: 0, discountRate }
      });
    }
  } catch (e) {
    console.error("DDM Model error: ", e);
  }

  let totalWeight = 0;
  results.forEach((r) => {
    if (!r.disabled && r.value > 0) totalWeight += r.weight;
  });

  let averageFairValue = 0;
  results.forEach((r) => {
    if (!r.disabled && r.value > 0) {
      const adjustedWeight = r.weight / totalWeight;
      averageFairValue += r.value * adjustedWeight;
    }
  });

  averageFairValue = parseFloat(averageFairValue.toFixed(2));
  const upsidePercent = parseFloat((((averageFairValue - price) / price) * 100).toFixed(2));
  const lowRange = parseFloat((averageFairValue * 0.75).toFixed(2));
  const highRange = parseFloat((averageFairValue * 1.25).toFixed(2));

  let uncertainty = "Media";
  const beta = metrics.beta || 1.0;
  if (beta < 0.9) uncertainty = "Baja";
  else if (beta > 1.4) uncertainty = "Alta";

  return {
    averageFairValue,
    upsidePercent,
    lowRange,
    highRange,
    uncertainty,
    models: results
  };
}

// Crypto valuation models
export function calculateCryptoFairValue(metrics, price) {
  const {
    activeAddresses,
    miningCost,
    stockToFlow,
    nvtRatio
  } = metrics;
  
  const results = [];

  try {
    const C = symbolScaleCoeff(metrics.symbol || "BTC");
    const metcalfeVal = C * Math.pow(activeAddresses, 1.4);
    
    results.push({
      name: "Ley de Metcalfe (Efecto Red)",
      description: "Valora el activo en base al crecimiento y uso activo de direcciones en la red.",
      value: parseFloat(metcalfeVal.toFixed(2)),
      weight: 0.35,
      params: { activeAddresses }
    });
  } catch (e) {
    console.error("Metcalfe model error", e);
  }

  try {
    const prodVal = miningCost;
    results.push({
      name: "Modelo de Costo de Produccion",
      description: "Basado en el costo energetico y de hardware para minar/validar bloques de la red.",
      value: parseFloat(prodVal.toFixed(2)),
      weight: 0.25,
      params: { miningCost }
    });
  } catch (e) {
    console.error("Production cost model error", e);
  }

  try {
    const s2fVal = Math.exp(1.46) * Math.pow(stockToFlow, 2.7);
    results.push({
      name: "Modelo de Escasez Stock-to-Flow",
      description: "Calcula el valor razonable basado en la tasa de emision anual frente a la oferta circulante.",
      value: parseFloat(s2fVal.toFixed(2)),
      weight: 0.25,
      params: { stockToFlow }
    });
  } catch (e) {
    console.error("S2F model error", e);
  }

  try {
    const estimatedBlockchainVolume = metrics.volume / 10;
    const nvtVal = (estimatedBlockchainVolume * nvtRatio) / 19600000;
    const adjustedNvtVal = Math.max(price * 0.6, Math.min(price * 1.5, nvtVal));

    results.push({
      name: "Multiplos NVT Transaccionales",
      description: "Mide la relacion entre el valor de mercado de la red y el volumen de transacciones en cadena.",
      value: parseFloat(adjustedNvtVal.toFixed(2)),
      weight: 0.15,
      params: { nvtRatio }
    });
  } catch (e) {
    console.error("NVT model error", e);
  }

  let totalWeight = 0;
  results.forEach((r) => {
    if (r.value > 0) totalWeight += r.weight;
  });

  let averageFairValue = 0;
  results.forEach((r) => {
    if (r.value > 0) {
      const adjustedWeight = r.weight / totalWeight;
      averageFairValue += r.value * adjustedWeight;
    }
  });

  averageFairValue = parseFloat(averageFairValue.toFixed(2));
  const upsidePercent = parseFloat((((averageFairValue - price) / price) * 100).toFixed(2));
  const lowRange = parseFloat((averageFairValue * 0.70).toFixed(2));
  const highRange = parseFloat((averageFairValue * 1.30).toFixed(2));
  
  return {
    averageFairValue,
    upsidePercent,
    lowRange,
    highRange,
    uncertainty: "Alta",
    models: results
  };
}

function symbolScaleCoeff(symbol) {
  const sym = symbol.toUpperCase();
  if (sym.includes("BTC")) {
    return 0.32;
  } else if (sym.includes("ETH")) {
    return 0.08;
  }
  return 0.15;
}
