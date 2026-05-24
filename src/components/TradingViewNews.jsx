import React, { useEffect, useMemo, useState } from "react";
import { ExternalLink, Newspaper } from "lucide-react";
import { fetchLatestMarketNews } from "../services/newsApi";

function formatDateTime(timestamp) {
  return new Intl.DateTimeFormat("es-MX", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(timestamp));
}

function timeAgoLabel(timestamp) {
  const diffMs = Date.now() - timestamp;
  const mins = Math.floor(diffMs / (1000 * 60));
  if (mins < 60) return `hace ${Math.max(mins, 1)} min`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `hace ${hours} h`;
  const days = Math.floor(hours / 24);
  return `hace ${days} d`;
}

export default function TradingViewNews({ symbol, isCrypto }) {
  const [newsState, setNewsState] = useState({
    loading: true,
    items: [],
    total24h: 0,
    trustedOnly: true,
  });

  useEffect(() => {
    let isMounted = true;

    const loadNews = async () => {
      setNewsState((prev) => ({ ...prev, loading: true }));
      const result = await fetchLatestMarketNews({ symbol, isCrypto, maxItems: 10 });

      if (isMounted) {
        setNewsState({
          loading: false,
          items: result.items,
          total24h: result.total24h,
          trustedOnly: result.trustedOnly,
        });
      }
    };

    loadNews();
    const intervalId = window.setInterval(loadNews, 5 * 60 * 1000);

    return () => {
      isMounted = false;
      window.clearInterval(intervalId);
    };
  }, [symbol, isCrypto]);

  const emptyMessage = useMemo(() => {
    if (newsState.loading) return "Cargando noticias recientes...";
    return "No encontramos noticias recientes (últimas 24h a 7 días) para este activo.";
  }, [newsState.loading]);

  return (
    <div style={newsWrapperStyle} className="card news-wrapper">
      <div style={headerStyle}>
        <h3 style={titleStyle}>Noticias de Último Momento</h3>
        <div style={headerBadgesStyle}>
          <span style={windowBadgeStyle}>24h: {newsState.total24h}</span>
          <span style={newsBadgeStyle}>
            {newsState.trustedOnly ? "Fuentes Verificadas" : "Fuentes de Mercado"}
          </span>
        </div>
      </div>

      <div style={newsContainerStyle}>
        {newsState.items.length === 0 ? (
          <div style={emptyStateStyle}>
            <Newspaper size={18} />
            <span>{emptyMessage}</span>
          </div>
        ) : (
          newsState.items.map((item) => (
            <a
              key={`${item.url}-${item.publishedAt}`}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              style={newsCardStyle}
            >
              <div style={newsTopRowStyle}>
                <span style={publisherStyle}>{item.publisher}</span>
                <div style={dateMetaStyle}>
                  <span style={dateStyle}>{timeAgoLabel(item.publishedAt)}</span>
                  <ExternalLink size={13} />
                </div>
              </div>
              <h4 style={headlineStyle}>{item.title}</h4>
              <span style={timestampStyle}>{formatDateTime(item.publishedAt)}</span>
            </a>
          ))
        )}
      </div>
    </div>
  );
}

const newsWrapperStyle = {
  gridColumn: "span 12",
  minHeight: "360px",
  display: "flex",
  flexDirection: "column",
  padding: "1.25rem",
  gap: "1rem",
};

const headerStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  gap: "1rem",
  flexWrap: "wrap",
};

const titleStyle = {
  fontSize: "0.9rem",
  fontWeight: "700",
  color: "var(--text-secondary)",
  textTransform: "uppercase",
  letterSpacing: "0.05em",
};

const headerBadgesStyle = {
  display: "flex",
  alignItems: "center",
  gap: "0.45rem",
  flexWrap: "wrap",
};

const windowBadgeStyle = {
  fontSize: "0.65rem",
  fontWeight: "700",
  color: "var(--color-blue)",
  backgroundColor: "var(--color-blue-glow)",
  padding: "0.15rem 0.45rem",
  borderRadius: "4px",
  textTransform: "uppercase",
};

const newsBadgeStyle = {
  fontSize: "0.65rem",
  fontWeight: "700",
  color: "var(--color-green)",
  backgroundColor: "var(--color-green-glow)",
  padding: "0.15rem 0.45rem",
  borderRadius: "4px",
  textTransform: "uppercase",
};

const newsContainerStyle = {
  flex: 1,
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
  gap: "0.75rem",
  overflowY: "auto",
  paddingRight: "0.2rem",
};

const newsCardStyle = {
  display: "flex",
  flexDirection: "column",
  gap: "0.4rem",
  textDecoration: "none",
  color: "inherit",
  border: "1px solid var(--border-color)",
  borderRadius: "10px",
  padding: "0.8rem",
  backgroundColor: "rgba(0, 0, 0, 0.12)",
  transition: "border-color 0.2s ease, transform 0.2s ease",
};

const newsTopRowStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  gap: "0.5rem",
};

const publisherStyle = {
  fontSize: "0.72rem",
  fontWeight: "700",
  color: "var(--text-secondary)",
  textTransform: "uppercase",
  letterSpacing: "0.03em",
};

const dateMetaStyle = {
  display: "flex",
  alignItems: "center",
  gap: "0.35rem",
  color: "var(--text-muted)",
};

const dateStyle = {
  fontSize: "0.68rem",
  fontWeight: "600",
};

const headlineStyle = {
  fontSize: "0.95rem",
  lineHeight: "1.35",
  color: "var(--text-primary)",
  margin: 0,
  fontWeight: "600",
};

const timestampStyle = {
  fontSize: "0.68rem",
  color: "var(--text-muted)",
};

const emptyStateStyle = {
  display: "flex",
  alignItems: "center",
  gap: "0.6rem",
  color: "var(--text-muted)",
  fontSize: "0.8rem",
  border: "1px dashed var(--border-color)",
  borderRadius: "10px",
  padding: "1rem",
};
