import React, { useEffect, useRef } from 'react';
import { resolveTradingViewSymbol } from '../services/tradingView';

export default function TechnicalGauge({ symbol, isCrypto, exchange }) {
  const containerRef = useRef(null);

  useEffect(() => {
    const tvSymbol = resolveTradingViewSymbol({ symbol, isCrypto, exchange });

    // Vaciar el contenedor para recrear el widget al cambiar de símbolo
    if (containerRef.current) {
      containerRef.current.innerHTML = '';
    }

    const script = document.createElement('script');
    script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-technical-analysis.js';
    script.async = true;
    script.type = 'text/javascript';
    
    // Configuración del widget en formato JSON
    const widgetConfig = {
      "interval": "1D",
      "width": "100%",
      "isTransparent": true,
      "height": "100%",
      "symbol": tvSymbol,
      "showIntervalTabs": true,
      "locale": "es",
      "colorTheme": "dark"
    };

    script.text = JSON.stringify(widgetConfig);
    containerRef.current.appendChild(script);

    return () => {
      // Limpieza
    };
  }, [symbol, isCrypto, exchange]);

  return (
    <div style={gaugeWrapperStyle} className="card gauge-wrapper">
      <div style={headerStyle}>
        <h3 style={titleStyle}>Análisis Técnico</h3>
        <span style={gaugeBadgeStyle}>Consenso</span>
      </div>
      <div style={gaugeContainerStyle}>
        <div ref={containerRef} className="tradingview-widget-container" style={{ height: '100%', width: '100%' }}>
          <div className="tradingview-widget-container__widget"></div>
        </div>
      </div>
    </div>
  );
}

const gaugeWrapperStyle = {
  gridColumn: 'span 12',
  height: '420px',
  display: 'flex',
  flexDirection: 'column',
  padding: '1.25rem',
  gap: '1rem',
};

const headerStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
};

const titleStyle = {
  fontSize: '0.9rem',
  fontWeight: '700',
  color: 'var(--text-secondary)',
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
};

const gaugeBadgeStyle = {
  fontSize: '0.65rem',
  fontWeight: '700',
  color: 'var(--color-yellow)',
  backgroundColor: 'var(--color-yellow-glow)',
  padding: '0.15rem 0.4rem',
  borderRadius: '4px',
  textTransform: 'uppercase',
};

const gaugeContainerStyle = {
  flex: 1,
  width: '100%',
  height: '100%',
  minHeight: '300px',
  borderRadius: '8px',
  overflow: 'hidden',
};
