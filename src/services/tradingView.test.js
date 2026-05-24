import test from "node:test";
import assert from "node:assert/strict";

import { resolveTradingViewSymbol } from "./tradingView.js";

test("resolveTradingViewSymbol uses Binance pairs for crypto assets", () => {
  assert.equal(resolveTradingViewSymbol({ symbol: "BTC-USD", isCrypto: true }), "BINANCE:BTCUSDT");
});

test("resolveTradingViewSymbol uses the live stock exchange when available", () => {
  assert.equal(
    resolveTradingViewSymbol({ symbol: "BABA", isCrypto: false, exchange: "NYSE" }),
    "NYSE:BABA"
  );
});

test("resolveTradingViewSymbol falls back to NASDAQ for stocks without exchange metadata", () => {
  assert.equal(
    resolveTradingViewSymbol({ symbol: "AAPL", isCrypto: false }),
    "NASDAQ:AAPL"
  );
});

test("resolveTradingViewSymbol maps NYSE Arca ETF listings to AMEX for TradingView", () => {
  assert.equal(
    resolveTradingViewSymbol({ symbol: "VOO", isCrypto: false, exchange: "NYSE Arca" }),
    "AMEX:VOO"
  );
});

test("resolveTradingViewSymbol maps Nasdaq market codes used by Yahoo to NASDAQ", () => {
  assert.equal(
    resolveTradingViewSymbol({ symbol: "QQQ", isCrypto: false, exchange: "NMS" }),
    "NASDAQ:QQQ"
  );
});

test("resolveTradingViewSymbol maps OTC listings for ADRs like Tencent", () => {
  assert.equal(
    resolveTradingViewSymbol({ symbol: "TCEHY", isCrypto: false, exchange: "PNK" }),
    "OTC:TCEHY"
  );
});

test("resolveTradingViewSymbol maps Hong Kong exchange listings", () => {
  assert.equal(
    resolveTradingViewSymbol({ symbol: "0700.HK", isCrypto: false, exchange: "HKG" }),
    "HKEX:0700.HK"
  );
});
