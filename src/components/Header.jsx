import React from 'react';
import { Star, StarOff, Globe, Coins, ShieldAlert, ArrowUpRight, ArrowDownRight } from 'lucide-react';

export default function Header({ 
  data, 
  watchlist, 
  watchlistName,
  onToggleWatchlist 
}) {
  const { symbol, name, price, change, changePercent, isCrypto, metrics, dataSource } = data;
  const isWatchlisted = watchlist.includes(symbol);

  // Formateadores numéricos
  const formatMoney = (value) => {
    if (!value) return "N/A";
    if (value >= 1e12) return `$${(value / 1e12).toFixed(2)}T`;
    if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
    if (value >= 1e6) return `$${(value / 1e6).toFixed(2)}M`;
    return `$${value.toLocaleString()}`;
  };

  const isUp = change >= 0;
  const sourceToneStyles = {
    live: {
      color: 'var(--color-green)',
      backgroundColor: 'var(--color-green-glow)',
      borderColor: 'rgba(16, 185, 129, 0.2)',
    },
    mixed: {
      color: 'var(--color-yellow)',
      backgroundColor: 'var(--color-yellow-glow)',
      borderColor: 'rgba(245, 158, 11, 0.2)',
    },
    secondary: {
      color: 'var(--color-blue)',
      backgroundColor: 'var(--color-blue-glow)',
      borderColor: 'rgba(59, 130, 246, 0.2)',
    },
    fallback: {
      color: 'var(--color-red)',
      backgroundColor: 'var(--color-red-glow)',
      borderColor: 'rgba(239, 68, 68, 0.2)',
    },
  };
  const sourceBadgeStyle = sourceToneStyles[dataSource?.tone || 'secondary'];

  return (
    <div style={headerContainerStyle}>
      {/* Ticker y Nombre */}
      <div style={titleAreaStyle}>
        <div style={tickerBadgeStyle}>
          {isCrypto ? <Coins size={16} color="#f59e0b" /> : <Globe size={16} color="#3b82f6" />}
          <span style={tickerSymbolStyle}>{symbol}</span>
        </div>
        <div style={companyInfoStyle}>
          <div style={nameRowStyle}>
            <h2 style={companyNameStyle}>{name}</h2>
            <button 
              onClick={() => onToggleWatchlist(symbol)}
              style={starButtonStyle}
              title={
                isWatchlisted
                  ? `Quitar de ${watchlistName || 'watchlist'}`
                  : `Agregar a ${watchlistName || 'watchlist'}`
              }
            >
              <Star 
                size={20} 
                fill={isWatchlisted ? "var(--color-yellow)" : "none"} 
                color={isWatchlisted ? "var(--color-yellow)" : "var(--text-muted)"} 
              />
            </button>
          </div>
          <span style={industryTextStyle}>
            {isCrypto ? "Criptomoneda / Activo Digital" : `${metrics.sector} • ${metrics.industry}`}
          </span>
        </div>
      </div>

      {/* Precio Real */}
      <div style={priceAreaStyle}>
        <div style={priceRowStyle}>
          <span style={priceValueStyle}>
            {isCrypto 
              ? `$${price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` 
              : `$${price.toFixed(2)}`
            }
          </span>
          <div style={{
            ...badgeStyle,
            backgroundColor: isUp ? 'var(--color-green-glow)' : 'var(--color-red-glow)',
            color: isUp ? 'var(--color-green)' : 'var(--color-red)'
          }}>
            {isUp ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
            <span style={badgeTextStyle}>
              {isUp ? `+${changePercent}%` : `${changePercent}%`}
            </span>
          </div>
        </div>
        <div style={sourceRowStyle}>
          <span style={lastUpdateStyle}>Precio en USD • Cotización en tiempo real</span>
          <div
            title={dataSource?.detail || 'Fuente del dato'}
            style={{
              ...dataSourceBadgeStyle,
              ...sourceBadgeStyle,
            }}
          >
            Fuente: {dataSource?.label || 'Mercado'}
          </div>
        </div>
      </div>

      {/* Métricas Rápidas */}
      <div style={metricsRowStyle}>
        <div style={metricItemStyle}>
          <span style={metricLabelStyle}>CAP. DE MERCADO</span>
          <span style={metricValStyle}>{formatMoney(metrics.marketCap)}</span>
        </div>
        <div style={metricItemStyle}>
          <span style={metricLabelStyle}>VOLUMEN (24H/AVG)</span>
          <span style={metricValStyle}>{formatMoney(metrics.volume)}</span>
        </div>
        <div style={metricItemStyle}>
          <span style={metricLabelStyle}>{isCrypto ? "NVT RATIO" : "Rendimiento Div."}</span>
          <span style={metricValStyle}>
            {isCrypto 
              ? `${metrics.nvtRatio || 'N/A'}` 
              : metrics.dividendPerShare > 0 
                ? `${((metrics.dividendPerShare / price) * 100).toFixed(2)}%`
                : "0.00%"
            }
          </span>
        </div>
        <div style={metricItemStyle}>
          <span style={metricLabelStyle}>{isCrypto ? "COSTE DE MINERÍA" : "Beta (Volatilidad)"}</span>
          <span style={metricValStyle}>
            {isCrypto 
              ? `$${metrics.miningCost?.toLocaleString()}` 
              : `${metrics.beta?.toFixed(2) || '1.00'}`
            }
          </span>
        </div>
      </div>
    </div>
  );
}

const headerContainerStyle = {
  display: 'flex',
  flexWrap: 'wrap',
  justifyContent: 'space-between',
  alignItems: 'center',
  padding: '1.25rem',
  backgroundColor: 'var(--bg-card)',
  border: '1px solid var(--border-color)',
  borderRadius: '12px',
  gap: '1.5rem',
  boxShadow: 'var(--shadow-sm)',
};

const titleAreaStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '1rem',
  flex: '1 1 300px',
};

const tickerBadgeStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '0.4rem',
  backgroundColor: 'rgba(0,0,0,0.3)',
  border: '1px solid var(--border-color)',
  padding: '0.4rem 0.75rem',
  borderRadius: '8px',
};

const tickerSymbolStyle = {
  fontSize: '1rem',
  fontWeight: '700',
  color: 'var(--text-primary)',
};

const companyInfoStyle = {
  display: 'flex',
  flexDirection: 'column',
};

const nameRowStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '0.5rem',
};

const companyNameStyle = {
  fontSize: '1.3rem',
  fontWeight: '700',
  color: 'var(--text-primary)',
  lineHeight: '1.2',
};

const starButtonStyle = {
  background: 'none',
  border: 'none',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};

const industryTextStyle = {
  fontSize: '0.75rem',
  color: 'var(--text-secondary)',
  fontWeight: '500',
  marginTop: '0.2rem',
};

const priceAreaStyle = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  flex: '0 1 auto',
};

const priceRowStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '0.75rem',
};

const priceValueStyle = {
  fontSize: '1.8rem',
  fontWeight: '800',
  color: 'var(--text-primary)',
  letterSpacing: '-0.02em',
};

const badgeStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '0.2rem',
  padding: '0.25rem 0.6rem',
  borderRadius: '6px',
  fontSize: '0.8rem',
  fontWeight: '700',
};

const badgeTextStyle = {
  lineHeight: '1',
};

const lastUpdateStyle = {
  fontSize: '0.65rem',
  color: 'var(--text-muted)',
  marginTop: '0.25rem',
  fontWeight: '500',
};

const sourceRowStyle = {
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: '0.5rem',
  marginTop: '0.25rem',
};

const dataSourceBadgeStyle = {
  fontSize: '0.62rem',
  fontWeight: '700',
  padding: '0.2rem 0.5rem',
  borderRadius: '999px',
  border: '1px solid',
  lineHeight: '1',
};

const metricsRowStyle = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: '1.25rem',
  flex: '1 1 100%',
  paddingTop: '1rem',
  borderTop: '1px solid rgba(255, 255, 255, 0.03)',
  justifyContent: 'space-between',
};

const metricItemStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '0.25rem',
  flex: '1 1 120px',
};

const metricLabelStyle = {
  fontSize: '0.65rem',
  fontWeight: '700',
  color: 'var(--text-muted)',
  letterSpacing: '0.05em',
};

const metricValStyle = {
  fontSize: '0.95rem',
  fontWeight: '600',
  color: 'var(--text-primary)',
};
