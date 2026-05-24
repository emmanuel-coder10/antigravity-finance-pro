import React, { useEffect, useState } from 'react';
import { AlertCircle, Loader2 } from 'lucide-react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import FairValuePanel from './components/FairValuePanel';
import TradingViewChart from './components/TradingViewChart';
import TechnicalGauge from './components/TechnicalGauge';
import TradingViewNews from './components/TradingViewNews';
import AIAgentPanel from './components/AIAgentPanel';
import SettingsModal from './components/SettingsModal';
import { fetchFinancialData } from './services/financeApi';

export default function App() {
  const [symbol, setSymbol] = useState('AAPL');
  const [data, setData] = useState(null);
  const [calculatedValues, setCalculatedValues] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isChartFocusMode, setIsChartFocusMode] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem('app_theme') || 'dark');
  const [dataRefreshVersion, setDataRefreshVersion] = useState(0);

  const [watchlistState, setWatchlistState] = useState(() => {
    const savedV2 = localStorage.getItem('watchlists_v2');
    if (savedV2) {
      try {
        const parsed = JSON.parse(savedV2);
        if (Array.isArray(parsed?.lists) && parsed.lists.length > 0 && parsed?.activeListId) {
          return parsed;
        }
      } catch (error) {
        console.warn('Invalid watchlists_v2 payload, falling back to legacy watchlist.', error);
      }
    }

    const savedLegacy = localStorage.getItem('watchlist');
    const legacySymbols = savedLegacy ? JSON.parse(savedLegacy) : ['AAPL', 'MSFT', 'TSLA', 'NVDA', 'BTC', 'ETH'];
    return {
      activeListId: 'wl-default',
      lists: [
        {
          id: 'wl-default',
          name: 'Principal',
          symbols: Array.isArray(legacySymbols) ? legacySymbols : ['AAPL', 'MSFT', 'TSLA', 'NVDA', 'BTC', 'ETH'],
        },
      ],
    };
  });

  useEffect(() => {
    localStorage.setItem('watchlists_v2', JSON.stringify(watchlistState));
  }, [watchlistState]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('app_theme', theme);
  }, [theme]);

  useEffect(() => {
    const loadFinancials = async () => {
      setLoading(true);
      setError(null);

      try {
        const result = await fetchFinancialData(symbol);
        setData(result);

        if (result.symbol && result.symbol !== symbol) {
          setSymbol(result.symbol);
        }
      } catch (err) {
        console.error('Error loading financials:', err);
        setError('No se pudieron cargar los datos fundamentales de este activo. Intenta con otro símbolo.');
      } finally {
        setLoading(false);
      }
    };

    loadFinancials();
  }, [symbol, dataRefreshVersion]);

  const handleApiSettingsApplied = () => {
    setDataRefreshVersion((prev) => prev + 1);
  };

  const handleSymbolSelect = (newSymbol) => {
    setSymbol(newSymbol.trim().toUpperCase());
  };

  const activeWatchlist =
    watchlistState.lists.find((list) => list.id === watchlistState.activeListId) ||
    watchlistState.lists[0];
  const activeWatchlistSymbols = activeWatchlist?.symbols || [];

  const handleToggleWatchlist = (sym) => {
    const cleanSym = sym.trim().toUpperCase();
    setWatchlistState((prev) => {
      const lists = prev.lists.map((list) => {
        if (list.id !== prev.activeListId) return list;
        const exists = list.symbols.includes(cleanSym);
        return {
          ...list,
          symbols: exists ? list.symbols.filter((s) => s !== cleanSym) : [...list.symbols, cleanSym],
        };
      });

      return { ...prev, lists };
    });
  };

  const handleCreateWatchlist = (name) => {
    const cleanName = name.trim();
    if (!cleanName) return;

    setWatchlistState((prev) => {
      const existingNames = new Set(prev.lists.map((list) => list.name.toLowerCase()));
      let finalName = cleanName;
      let suffix = 2;

      while (existingNames.has(finalName.toLowerCase())) {
        finalName = `${cleanName} ${suffix}`;
        suffix += 1;
      }

      const newList = {
        id: `wl-${Date.now()}`,
        name: finalName,
        symbols: [],
      };

      return {
        activeListId: newList.id,
        lists: [...prev.lists, newList],
      };
    });
  };

  const handleSelectWatchlist = (listId) => {
    setWatchlistState((prev) => {
      if (!prev.lists.some((list) => list.id === listId)) {
        return prev;
      }
      return { ...prev, activeListId: listId };
    });
  };

  const handleDeleteWatchlist = (listId) => {
    setWatchlistState((prev) => {
      if (prev.lists.length <= 1) {
        return prev;
      }

      const remaining = prev.lists.filter((list) => list.id !== listId);
      const nextActiveId = prev.activeListId === listId ? remaining[0].id : prev.activeListId;
      return {
        activeListId: nextActiveId,
        lists: remaining,
      };
    });
  };

  const handleCalculatedValuesChange = (values) => {
    setCalculatedValues(values);
  };

  return (
    <div className="app-layout">
      {!isChartFocusMode && (
        <Sidebar
          currentSymbol={symbol}
          onSymbolSelect={handleSymbolSelect}
          onOpenSettings={() => setIsSettingsOpen(true)}
          theme={theme}
          watchlist={activeWatchlistSymbols}
          watchlists={watchlistState.lists}
          activeWatchlistId={watchlistState.activeListId}
          onSelectWatchlist={handleSelectWatchlist}
          onCreateWatchlist={handleCreateWatchlist}
          onDeleteWatchlist={handleDeleteWatchlist}
          onToggleWatchlist={handleToggleWatchlist}
        />
      )}

      <main className={`main-content ${isChartFocusMode ? 'focus-mode-main-content' : 'desktop-main-content'}`}>
        {error && (
          <div style={errorBannerStyle}>
            <AlertCircle size={18} color="var(--color-red)" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div style={loaderContainerStyle}>
            <Loader2
              size={40}
              className="pulse"
              color="var(--color-green)"
              style={{ animation: 'spin 1.5s linear infinite' }}
            />
            <span style={loaderTextStyle}>Actualizando análisis financiero para {symbol}...</span>
          </div>
        ) : (
          data && (
            <>
              <Header
                data={data}
                watchlist={activeWatchlistSymbols}
                watchlistName={activeWatchlist?.name || 'Watchlist'}
                onToggleWatchlist={handleToggleWatchlist}
              />

              {isChartFocusMode ? (
                <div className="focus-mode-chart-stage">
                  <TradingViewChart
                    symbol={data.symbol}
                    isCrypto={data.isCrypto}
                    exchange={data.exchange}
                    isFocusMode={true}
                    onToggleFocus={() => setIsChartFocusMode(false)}
                  />
                </div>
              ) : (
                <div className="dashboard-grid">
                  <TradingViewChart
                    symbol={data.symbol}
                    isCrypto={data.isCrypto}
                    exchange={data.exchange}
                    isFocusMode={false}
                    onToggleFocus={() => setIsChartFocusMode(true)}
                  />

                  <TechnicalGauge
                    symbol={data.symbol}
                    isCrypto={data.isCrypto}
                    exchange={data.exchange}
                  />

                  <TradingViewNews
                    symbol={data.symbol}
                    isCrypto={data.isCrypto}
                    exchange={data.exchange}
                  />

                  <FairValuePanel
                    data={data}
                    onCalculatedValuesChange={handleCalculatedValuesChange}
                  />

                  <AIAgentPanel
                    data={data}
                    calculatedValues={calculatedValues}
                  />
                </div>
              )}
            </>
          )
        )}
      </main>

      {isSettingsOpen && (
        <SettingsModal
          currentTheme={theme}
          onThemeChange={setTheme}
          onApiSettingsApplied={handleApiSettingsApplied}
          onClose={() => setIsSettingsOpen(false)}
        />
      )}
    </div>
  );
}

const loaderContainerStyle = {
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  alignItems: 'center',
  flex: 1,
  minHeight: '400px',
  gap: '1rem',
};

const loaderTextStyle = {
  fontSize: '0.9rem',
  color: 'var(--text-secondary)',
  fontWeight: '500',
};

const errorBannerStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '0.75rem',
  backgroundColor: 'var(--color-red-glow)',
  border: '1px solid var(--color-red)',
  padding: '0.85rem 1.25rem',
  borderRadius: '10px',
  color: 'var(--text-primary)',
  fontSize: '0.85rem',
  fontWeight: '500',
};
