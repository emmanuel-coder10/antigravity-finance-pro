import test from 'node:test';
import assert from 'node:assert/strict';

function createStorage(initial = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem(key) {
      return data.has(key) ? data.get(key) : null;
    },
    setItem(key, value) {
      data.set(key, String(value));
    },
    removeItem(key) {
      data.delete(key);
    },
    clear() {
      data.clear();
    },
  };
}

globalThis.localStorage = createStorage({
  fmp_api_key: 'test-key',
});

test('fetchFinancialData uses current FMP stable endpoints for stocks', async () => {
  const requestedUrls = [];

  globalThis.fetch = async (url) => {
    requestedUrls.push(String(url));

    if (String(url).includes('/stable/quote?symbol=AAPL')) {
      return {
        ok: true,
        json: async () => ([{
          symbol: 'AAPL',
          name: 'Apple Inc.',
          price: 308.82,
          change: 3.83,
          changePercentage: 1.25578,
          marketCap: 4535749279920,
          volume: 43605063,
        }]),
      };
    }

    if (String(url).includes('/stable/profile?symbol=AAPL')) {
      return {
        ok: true,
        json: async () => ([{
          symbol: 'AAPL',
          companyName: 'Apple Inc.',
          beta: 1.065,
          lastDividend: 1.05,
          sector: 'Technology',
          industry: 'Consumer Electronics',
          exchange: 'NASDAQ',
          description: 'Profile from FMP stable endpoint.',
        }]),
      };
    }

    if (String(url).includes('/stable/key-metrics-ttm?symbol=AAPL')) {
      return {
        ok: true,
        json: async () => ([{
          symbol: 'AAPL',
          bookValuePerShareTTM: 4.43,
          freeCashFlowPerShareTTM: 7.12,
          peRatioTTM: 32.1,
          pbRatioTTM: 69.71,
        }]),
      };
    }

    throw new Error(`Unexpected URL: ${url}`);
  };

  const { fetchFinancialData } = await import(`./financeApi.js?stock=${Date.now()}`);
  const result = await fetchFinancialData('AAPL');

  assert.equal(result.symbol, 'AAPL');
  assert.equal(result.name, 'Apple Inc.');
  assert.equal(result.price, 308.82);
  assert.equal(result.change, 3.83);
  assert.equal(result.changePercent, 1.26);
  assert.equal(result.metrics.sector, 'Technology');
  assert.equal(result.exchange, 'NASDAQ');
  assert.equal(result.dataSource.label, 'FMP');
  assert.ok(
    requestedUrls.some((url) => url.includes('/stable/quote?symbol=AAPL')),
    'expected stable quote endpoint to be requested',
  );
});

test('fetchFinancialData keeps crypto UI symbol format while using real live quote data', async () => {
  const requestedUrls = [];

  globalThis.fetch = async (url) => {
    requestedUrls.push(String(url));

    if (String(url).includes('/stable/quote?symbol=BTCUSD')) {
      return {
        ok: true,
        json: async () => ([{
          symbol: 'BTCUSD',
          name: 'Bitcoin USD',
          price: 76721.61,
          change: 1242.05,
          changePercentage: 1.64554,
          marketCap: 1532329260669,
          volume: 31631203683,
        }]),
      };
    }

    throw new Error(`Unexpected URL: ${url}`);
  };

  const { fetchFinancialData } = await import(`./financeApi.js?crypto=${Date.now()}`);
  const result = await fetchFinancialData('BTC');

  assert.equal(result.symbol, 'BTC-USD');
  assert.equal(result.isCrypto, true);
  assert.equal(result.price, 76721.61);
  assert.equal(result.changePercent, 1.65);
  assert.equal(result.dataSource.label, 'FMP');
  assert.ok(
    requestedUrls.some((url) => url.includes('/stable/quote?symbol=BTCUSD')),
    'expected stable crypto quote endpoint to be requested',
  );
});

test('fetchGlobalMarketSnapshots uses Yahoo Finance chart endpoint and formats live values', async () => {
  const requestedUrls = [];

  globalThis.fetch = async (url) => {
    requestedUrls.push(String(url));

    if (String(url).includes('/v8/finance/chart/%5EGSPC')) {
      return {
        ok: true,
        json: async () => ({
          chart: {
            result: [{ meta: { regularMarketPrice: 5312.44, chartPreviousClose: 5269.24 } }],
          },
        }),
      };
    }

    if (String(url).includes('/v8/finance/chart/%5EIXIC')) {
      return {
        ok: true,
        json: async () => ({
          chart: {
            result: [{ meta: { regularMarketPrice: 18940.12, chartPreviousClose: 18708.13 } }],
          },
        }),
      };
    }

    if (String(url).includes('/v8/finance/chart/%5EDJI')) {
      return {
        ok: true,
        json: async () => ({
          chart: {
            result: [{ meta: { regularMarketPrice: 39122.08, chartPreviousClose: 39180.84 } }],
          },
        }),
      };
    }

    if (String(url).includes('/v8/finance/chart/GC%3DF')) {
      return {
        ok: true,
        json: async () => ({
          chart: {
            result: [{ meta: { regularMarketPrice: 2387.6, chartPreviousClose: 2377.14 } }],
          },
        }),
      };
    }

    throw new Error(`Unexpected URL: ${url}`);
  };

  const { fetchGlobalMarketSnapshots } = await import(`./financeApi.js?markets=${Date.now()}`);
  const result = await fetchGlobalMarketSnapshots();

  assert.equal(result[0].name, 'S&P 500');
  assert.equal(result[0].price, '5,312.44');
  assert.equal(result[0].change, '+0.82%');
  assert.equal(result[1].symbol, '^IXIC');
  assert.equal(result[2].change, '-0.15%');
  assert.equal(result[3].price, '2,387.60');
  assert.ok(
    requestedUrls.some((url) => url.includes('query1.finance.yahoo.com/v8/finance/chart/%5EGSPC')),
    'expected Yahoo Finance chart endpoint to be requested',
  );
});

test('fetchFinancialData falls back to Yahoo chart quote for unsupported stocks instead of generic 150 price', async () => {
  globalThis.localStorage = createStorage({});
  const requestedUrls = [];

  globalThis.fetch = async (url) => {
    requestedUrls.push(String(url));

    if (String(url).includes('/api/yahoo-query1/v8/finance/chart/ASML')) {
      return {
        ok: true,
        json: async () => ({
          chart: {
            result: [{
              meta: {
                symbol: 'ASML',
                longName: 'ASML Holding N.V.',
                regularMarketPrice: 912.45,
                chartPreviousClose: 905.1,
                regularMarketVolume: 1452300,
                exchangeName: 'NASDAQ',
              },
            }],
          },
        }),
      };
    }

    if (String(url).includes('/api/yahoo-query2/v10/finance/quoteSummary/ASML')) {
      return {
        ok: false,
        status: 401,
        json: async () => ({}),
      };
    }

    throw new Error(`Unexpected URL: ${url}`);
  };

  globalThis.window = { location: { hostname: '127.0.0.1' } };

  const { fetchFinancialData } = await import(`./financeApi.js?asml=${Date.now()}`);
  const result = await fetchFinancialData('ASML');

  assert.equal(result.symbol, 'ASML');
  assert.equal(result.name, 'ASML Holding N.V.');
  assert.equal(result.price, 912.45);
  assert.equal(result.changePercent, 0.81);
  assert.equal(result.dataSource.label, 'Yahoo Finance');
  assert.equal(result.metrics.volume, 1452300);
  assert.notEqual(result.price, 150);
});

test('fetchFinancialData resolves company names like Nike to a tradable ticker before fetching data', async () => {
  globalThis.localStorage = createStorage({});
  globalThis.window = { location: { hostname: '127.0.0.1' } };

  globalThis.fetch = async (url) => {
    if (String(url).includes('/api/yahoo-query1/v1/finance/search?q=Nike')) {
      return {
        ok: true,
        json: async () => ({
          quotes: [
            {
              symbol: 'NKE',
              shortname: 'Nike, Inc.',
              exchange: 'NYQ',
              quoteType: 'EQUITY',
              isYahooFinance: true,
            },
          ],
        }),
      };
    }

    if (String(url).includes('/api/yahoo-query1/v8/finance/chart/NKE')) {
      return {
        ok: true,
        json: async () => ({
          chart: {
            result: [{
              meta: {
                symbol: 'NKE',
                longName: 'Nike, Inc.',
                regularMarketPrice: 103.24,
                chartPreviousClose: 101.88,
                regularMarketVolume: 8123400,
                exchangeName: 'NYQ',
              },
            }],
          },
        }),
      };
    }

    if (String(url).includes('/api/yahoo-query2/v10/finance/quoteSummary/NKE')) {
      return {
        ok: false,
        status: 401,
        json: async () => ({}),
      };
    }

    throw new Error(`Unexpected URL: ${url}`);
  };

  const { fetchFinancialData } = await import(`./financeApi.js?nike=${Date.now()}`);
  const result = await fetchFinancialData('Nike');

  assert.equal(result.symbol, 'NKE');
  assert.equal(result.name, 'Nike, Inc.');
  assert.equal(result.price, 103.24);
  assert.equal(result.exchange, 'NYQ');
  assert.notEqual(result.price, 150);
});

test('resolveRequestedSymbol uses local aliases before searching remote data', async () => {
  globalThis.localStorage = createStorage({});
  globalThis.window = { location: { hostname: '127.0.0.1' } };
  globalThis.fetch = async () => {
    throw new Error('Remote lookup should not be called for a known alias');
  };

  const { resolveRequestedSymbol } = await import(`./financeApi.js?resolve=${Date.now()}`);
  const result = await resolveRequestedSymbol('Nike');

  assert.equal(result.symbol, 'NKE');
});

test('resolveRequestedSymbol maps common crypto names to tradable USD pairs', async () => {
  globalThis.localStorage = createStorage({});
  globalThis.window = { location: { hostname: '127.0.0.1' } };
  globalThis.fetch = async () => {
    throw new Error('Remote lookup should not be called for known crypto aliases');
  };

  const { resolveRequestedSymbol } = await import(`./financeApi.js?crypto-alias=${Date.now()}`);

  const btc = await resolveRequestedSymbol('bitcoin');
  const eth = await resolveRequestedSymbol('ethereum');

  assert.equal(btc.symbol, 'BTC-USD');
  assert.equal(eth.symbol, 'ETH-USD');
});
