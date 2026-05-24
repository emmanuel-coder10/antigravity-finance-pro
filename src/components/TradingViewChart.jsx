import React, { useEffect, useRef } from 'react';
import { Maximize2, Minimize2 } from 'lucide-react';
import { resolveTradingViewSymbol } from '../services/tradingView';

export default function TradingViewChart({
  symbol,
  isCrypto,
  exchange,
  isFocusMode = false,
  onToggleFocus,
}) {
  const containerId = 'tradingview_chart_widget';
  const scriptLoaded = useRef(false);

  useEffect(() => {
    const tvSymbol = resolveTradingViewSymbol({ symbol, isCrypto, exchange });

    const initWidget = () => {
      const chartHost = document.getElementById(containerId);
      if (chartHost) {
        chartHost.innerHTML = '';
      }

      if (window.TradingView) {
        new window.TradingView.widget({
          autosize: true,
          symbol: tvSymbol,
          interval: 'D',
          timezone: 'Etc/UTC',
          theme: 'dark',
          style: '1',
          locale: 'es',
          enable_publishing: false,
          hide_side_toolbar: false,
          allow_symbol_change: false,
          container_id: containerId,
          studies: ['RSI@tv-basicstudies', 'MASimple@tv-basicstudies'],
          show_popup_button: true,
          popup_width: '1000',
          popup_height: '650',
          backgroundColor: '#16161a',
          gridColor: 'rgba(255, 255, 255, 0.02)',
        });
      }
    };

    if (window.TradingView) {
      initWidget();
    } else {
      const script = document.createElement('script');
      script.id = 'tradingview-widget-script';
      script.src = 'https://s3.tradingview.com/tv.js';
      script.async = true;
      script.onload = () => {
        scriptLoaded.current = true;
        initWidget();
      };
      document.head.appendChild(script);
    }
  }, [symbol, isCrypto, exchange, isFocusMode]);

  return (
    <div
      style={{
        ...chartWrapperStyle,
        ...(isFocusMode ? focusChartWrapperStyle : null),
      }}
      className="card chart-wrapper"
    >
      <div style={headerStyle}>
        <div style={headerMetaStyle}>
          <h3 style={titleStyle}>Gráfico Avanzado e Indicadores</h3>
          {isFocusMode && (
            <span style={focusHelperStyle}>
              Vista enfocada del activo
            </span>
          )}
        </div>

        <div style={headerActionsStyle}>
          <span style={liveBadgeStyle}>Real-time</span>
          {onToggleFocus && (
            <button
              type="button"
              onClick={onToggleFocus}
              style={focusButtonStyle}
              title={isFocusMode ? 'Volver al dashboard' : 'Expandir gráfica'}
            >
              {isFocusMode ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
              <span>{isFocusMode ? 'Volver' : 'Expandir'}</span>
            </button>
          )}
        </div>
      </div>

      <div id={containerId} style={chartContainerStyle} />
    </div>
  );
}

const chartWrapperStyle = {
  gridColumn: 'span 12',
  height: '620px',
  display: 'flex',
  flexDirection: 'column',
  padding: '1.25rem',
  gap: '1rem',
};

const focusChartWrapperStyle = {
  height: 'calc(100vh - 240px)',
  minHeight: '560px',
};

const headerStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  gap: '1rem',
  flexWrap: 'wrap',
};

const headerMetaStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '0.2rem',
};

const titleStyle = {
  fontSize: '0.9rem',
  fontWeight: '700',
  color: 'var(--text-secondary)',
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
};

const focusHelperStyle = {
  fontSize: '0.75rem',
  color: 'var(--text-muted)',
  fontWeight: '500',
};

const headerActionsStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '0.65rem',
  flexWrap: 'wrap',
  justifyContent: 'flex-end',
};

const liveBadgeStyle = {
  fontSize: '0.65rem',
  fontWeight: '700',
  color: '#ffffff',
  backgroundColor: 'var(--color-red)',
  padding: '0.15rem 0.4rem',
  borderRadius: '4px',
  textTransform: 'uppercase',
  animation: 'pulseAnimation 2s infinite',
};

const focusButtonStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: '0.4rem',
  border: '1px solid var(--border-color)',
  backgroundColor: 'var(--bg-card-hover)',
  color: 'var(--text-primary)',
  borderRadius: '999px',
  padding: '0.4rem 0.75rem',
  fontSize: '0.75rem',
  fontWeight: '700',
  cursor: 'pointer',
  transition: 'all 0.2s ease',
};

const chartContainerStyle = {
  flex: 1,
  width: '100%',
  borderRadius: '8px',
  overflow: 'hidden',
  border: '1px solid var(--border-color)',
};
