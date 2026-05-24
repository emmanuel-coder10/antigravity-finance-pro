export function resolveTradingViewSymbol({ symbol, isCrypto, exchange }) {
  const cleanSymbol = symbol.trim().toUpperCase().replace("-USD", "");

  if (isCrypto) {
    return `BINANCE:${cleanSymbol}USDT`;
  }

  const normalizedExchange = normalizeTradingViewExchange(exchange);
  const supportedExchange = normalizedExchange || "NASDAQ";

  return `${supportedExchange}:${cleanSymbol}`;
}

function normalizeTradingViewExchange(exchange) {
  const value = exchange?.trim().toUpperCase();
  if (!value) return null;

  if (
    value === "NASDAQ" ||
    value === "NMS" ||
    value === "NGM" ||
    value === "NCM" ||
    value.includes("NASDAQ")
  ) {
    return "NASDAQ";
  }

  if (
    value === "NYSE" ||
    value === "NYQ" ||
    value.includes("NEW YORK STOCK EXCHANGE")
  ) {
    return "NYSE";
  }

  if (
    value === "AMEX" ||
    value === "ASE" ||
    value === "ARCA" ||
    value === "PCX" ||
    value.includes("NYSE ARCA") ||
    value.includes("ARCA")
  ) {
    return "AMEX";
  }

  if (value === "BATS" || value === "BZX" || value.includes("CBOE")) {
    return "BATS";
  }

  if (value === "PNK" || value === "OTC" || value.includes("OTC")) {
    return "OTC";
  }

  if (value === "HKG" || value === "HKEX" || value.includes("HONG KONG")) {
    return "HKEX";
  }

  return null;
}
