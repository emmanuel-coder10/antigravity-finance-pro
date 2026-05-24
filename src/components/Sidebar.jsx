import React, { useEffect, useState } from 'react';
import { Search, Star, Settings, Trash2, Globe, Plus, List } from 'lucide-react';
import { fetchGlobalMarketSnapshots, resolveRequestedSymbol } from '../services/financeApi';
import logoHorizontalLight from '../assets/logo-horizontal-light.svg';
import logoHorizontalDark from '../assets/logo-horizontal-dark.svg';

const FALLBACK_GLOBAL_MARKETS = [
  { name: "S&P 500", symbol: "^GSPC", price: "5,304.72", change: "+0.70%" },
  { name: "NASDAQ", symbol: "^IXIC", price: "18,808.35", change: "+1.10%" },
  { name: "Dow Jones", symbol: "^DJI", price: "39,069.59", change: "+0.01%" },
  { name: "Oro", symbol: "GC=F", price: "233.15", change: "-1.24%" },
];

export default function Sidebar({
  currentSymbol,
  onSymbolSelect,
  onOpenSettings,
  theme,
  watchlists = [],
  activeWatchlistId = '',
  onSelectWatchlist,
  onCreateWatchlist,
  onDeleteWatchlist,
  watchlist,
  onToggleWatchlist
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [globalMarkets, setGlobalMarkets] = useState(FALLBACK_GLOBAL_MARKETS);
  const [isResolvingSymbol, setIsResolvingSymbol] = useState(false);
  const [searchFeedback, setSearchFeedback] = useState('');
  const [newWatchlistName, setNewWatchlistName] = useState('');

  useEffect(() => {
    let isMounted = true;

    const refreshGlobalMarkets = async () => {
      const snapshots = await fetchGlobalMarketSnapshots();
      if (isMounted) {
        setGlobalMarkets(snapshots);
      }
    };

    refreshGlobalMarkets();
    const intervalId = window.setInterval(refreshGlobalMarkets, 60000);

    return () => {
      isMounted = false;
      window.clearInterval(intervalId);
    };
  }, []);

  const handleSearchSubmit = async (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      const rawQuery = searchTerm.trim();
      setIsResolvingSymbol(true);
      setSearchFeedback('');

      try {
        const resolved = await resolveRequestedSymbol(rawQuery);
        const resolvedSymbol = resolved?.symbol?.trim().toUpperCase();

        if (resolvedSymbol) {
          onSymbolSelect(resolvedSymbol);
          if (resolvedSymbol !== rawQuery.toUpperCase()) {
            setSearchFeedback(`Usando ticker: ${resolvedSymbol}`);
          }
        }
      } catch (error) {
        console.error('Error resolving ticker before search:', error);
        onSymbolSelect(rawQuery.toUpperCase());
        setSearchFeedback('No se pudo validar el ticker; se intentó con el texto ingresado.');
      } finally {
        setIsResolvingSymbol(false);
      }

      setSearchTerm('');
    }
  };

  const handleQuickSelect = (sym) => {
    onSymbolSelect(sym);
  };

  const handleCreateWatchlist = (e) => {
    e.preventDefault();
    const cleanName = newWatchlistName.trim();
    if (!cleanName) return;
    onCreateWatchlist(cleanName);
    setNewWatchlistName('');
  };

  return (
    <aside style={sidebarStyle} className="sidebar-container">
      <div style={logoContainerStyle}>
        <img
          src={theme === 'light' ? logoHorizontalLight : logoHorizontalDark}
          alt="StockMarket AI - Analisis de Acciones"
          style={logoHorizontalStyle}
        />
      </div>

      <form onSubmit={handleSearchSubmit} style={searchFormStyle}>
        <div style={searchWrapperStyle}>
          <Search size={16} style={searchIconStyle} />
          <input
            type="text"
            placeholder="Buscar acción o cripto (ej: AAPL, BTC)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={searchInputStyle}
          />
        </div>
        {(isResolvingSymbol || searchFeedback) && (
          <div style={searchFeedbackStyle}>
            {isResolvingSymbol ? 'Validando ticker...' : searchFeedback}
          </div>
        )}
      </form>

      <div style={sectionStyle}>
        <h2 style={sectionTitleStyle}>
          <Globe size={14} style={{ marginRight: '6px' }} />
          Índices Globales
        </h2>
        <div style={marketsListStyle}>
          {globalMarkets.map((m) => (
            <div key={m.symbol} style={marketCardStyle}>
              <span style={marketNameStyle}>{m.name}</span>
              <div style={marketDataStyle}>
                <span style={marketPriceStyle}>{m.price}</span>
                <span
                  style={{
                    ...marketChangeStyle,
                    color: m.change.startsWith('+') ? '#10b981' : '#ef4444'
                  }}
                >
                  {m.change}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={sectionStyle}>
        <h2 style={sectionTitleStyle}>
          <Star size={14} style={{ marginRight: '6px' }} />
          Mi Watchlist
        </h2>
        <div style={watchlistManagerStyle}>
          <div style={watchlistSelectRowStyle}>
            <div style={watchlistSelectWrapStyle}>
              <List size={14} style={watchlistSelectIconStyle} />
              <select
                value={activeWatchlistId}
                onChange={(e) => onSelectWatchlist(e.target.value)}
                style={watchlistSelectStyle}
              >
                {watchlists.map((list) => (
                  <option key={list.id} value={list.id}>
                    {list.name}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={() => onDeleteWatchlist(activeWatchlistId)}
              style={{
                ...watchlistListDeleteStyle,
                opacity: watchlists.length <= 1 ? 0.45 : 1,
                cursor: watchlists.length <= 1 ? 'not-allowed' : 'pointer',
              }}
              disabled={watchlists.length <= 1}
              title={watchlists.length <= 1 ? 'Debes mantener al menos una watchlist' : 'Eliminar watchlist activa'}
            >
              <Trash2 size={14} />
            </button>
          </div>

          <form onSubmit={handleCreateWatchlist} style={watchlistCreateRowStyle}>
            <input
              type="text"
              value={newWatchlistName}
              onChange={(e) => setNewWatchlistName(e.target.value)}
              placeholder="Nombre de nueva watchlist"
              style={watchlistCreateInputStyle}
            />
            <button type="submit" style={watchlistCreateBtnStyle} title="Crear watchlist">
              <Plus size={14} />
              <span>Nueva</span>
            </button>
          </form>
        </div>

        <div style={watchlistContainerStyle}>
          {watchlist.length === 0 ? (
            <div style={emptyWatchlistStyle}>
              No tienes elementos. Agrega {currentSymbol} a tu lista de seguimiento presionando la estrella.
            </div>
          ) : (
            watchlist.map((sym) => {
              const isSelected = currentSymbol === sym;
              return (
                <div
                  key={sym}
                  onClick={() => handleQuickSelect(sym)}
                  style={{
                    ...watchlistItemStyle,
                    backgroundColor: isSelected ? 'rgba(16, 185, 129, 0.1)' : 'transparent',
                    borderColor: isSelected ? 'var(--color-green)' : 'transparent'
                  }}
                >
                  <span
                    style={{
                      fontWeight: '600',
                      color: isSelected ? 'var(--color-green)' : 'var(--text-primary)'
                    }}
                  >
                    {sym}
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleWatchlist(sym);
                    }}
                    style={deleteWatchlistBtnStyle}
                    title="Eliminar de Watchlist"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>

      <div style={footerStyle}>
        <button onClick={onOpenSettings} style={settingsBtnStyle}>
          <Settings size={18} />
          <span>Configuración API Keys</span>
        </button>
      </div>
    </aside>
  );
}

const sidebarStyle = {
  width: '280px',
  backgroundColor: 'var(--bg-card)',
  borderRight: '1px solid var(--border-color)',
  display: 'flex',
  flexDirection: 'column',
  height: '100%',
  overflowY: 'auto',
  position: 'fixed',
  top: 0,
  left: 0,
  zIndex: 100,
  transition: 'transform 0.3s ease',
};

const logoContainerStyle = {
  padding: '1.5rem',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  borderBottom: '1px solid var(--border-color)',
};

const logoHorizontalStyle = {
  width: '100%',
  maxWidth: '232px',
  height: 'auto',
  display: 'block',
};

const searchFormStyle = {
  padding: '1rem 1.25rem',
  display: 'flex',
  flexDirection: 'column',
  gap: '0.45rem',
};

const searchWrapperStyle = {
  position: 'relative',
  display: 'flex',
  alignItems: 'center',
};

const searchIconStyle = {
  position: 'absolute',
  left: '10px',
  color: 'var(--text-muted)',
};

const searchInputStyle = {
  width: '100%',
  padding: '0.6rem 0.8rem 0.6rem 2.2rem',
  backgroundColor: 'rgba(0,0,0,0.2)',
  border: '1px solid var(--border-color)',
  borderRadius: '8px',
  color: 'var(--text-primary)',
  fontFamily: 'var(--font-family)',
  fontSize: '0.85rem',
  outline: 'none',
  transition: 'border-color 0.2s',
};

const searchFeedbackStyle = {
  fontSize: '0.68rem',
  color: 'var(--color-green)',
  fontWeight: '600',
  paddingLeft: '0.2rem',
  minHeight: '1rem',
};

const sectionStyle = {
  padding: '1rem 1.25rem',
  display: 'flex',
  flexDirection: 'column',
  gap: '0.75rem',
};

const sectionTitleStyle = {
  fontSize: '0.75rem',
  fontWeight: '700',
  textTransform: 'uppercase',
  color: 'var(--text-muted)',
  letterSpacing: '0.1em',
  display: 'flex',
  alignItems: 'center',
};

const marketsListStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '0.5rem',
};

const marketCardStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  padding: '0.5rem 0.75rem',
  backgroundColor: 'rgba(0,0,0,0.15)',
  border: '1px solid rgba(255, 255, 255, 0.02)',
  borderRadius: '6px',
};

const marketNameStyle = {
  fontSize: '0.8rem',
  fontWeight: '500',
  color: 'var(--text-secondary)',
};

const marketDataStyle = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-end',
};

const marketPriceStyle = {
  fontSize: '0.8rem',
  fontWeight: '600',
  color: 'var(--text-primary)',
};

const marketChangeStyle = {
  fontSize: '0.7rem',
  fontWeight: '600',
};

const watchlistContainerStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '0.5rem',
};

const watchlistManagerStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '0.5rem',
};

const watchlistSelectRowStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '0.5rem',
};

const watchlistSelectWrapStyle = {
  position: 'relative',
  display: 'flex',
  alignItems: 'center',
  flex: 1,
};

const watchlistSelectIconStyle = {
  position: 'absolute',
  left: '10px',
  color: 'var(--text-muted)',
};

const watchlistSelectStyle = {
  width: '100%',
  padding: '0.5rem 0.75rem 0.5rem 2rem',
  borderRadius: '8px',
  border: '1px solid var(--border-color)',
  backgroundColor: 'rgba(0,0,0,0.2)',
  color: 'var(--text-primary)',
  fontFamily: 'var(--font-family)',
  fontSize: '0.75rem',
  fontWeight: '600',
  outline: 'none',
  appearance: 'none',
};

const watchlistListDeleteStyle = {
  width: '34px',
  height: '34px',
  borderRadius: '8px',
  border: '1px solid var(--border-color)',
  backgroundColor: 'rgba(255,255,255,0.02)',
  color: 'var(--text-muted)',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
};

const watchlistCreateRowStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '0.5rem',
  width: '100%',
};

const watchlistCreateInputStyle = {
  flex: 1,
  minWidth: 0,
  padding: '0.5rem 0.75rem',
  borderRadius: '8px',
  border: '1px solid var(--border-color)',
  backgroundColor: 'rgba(0,0,0,0.2)',
  color: 'var(--text-primary)',
  fontFamily: 'var(--font-family)',
  fontSize: '0.75rem',
  outline: 'none',
};

const watchlistCreateBtnStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: '0.25rem',
  flexShrink: 0,
  height: '34px',
  minWidth: '74px',
  borderRadius: '8px',
  border: '1px solid var(--color-green)',
  backgroundColor: 'var(--color-green-glow)',
  color: 'var(--color-green)',
  fontFamily: 'var(--font-family)',
  fontWeight: '700',
  fontSize: '0.72rem',
  padding: '0 0.5rem',
  cursor: 'pointer',
};

const emptyWatchlistStyle = {
  fontSize: '0.75rem',
  color: 'var(--text-muted)',
  textAlign: 'center',
  padding: '1rem 0.5rem',
  border: '1px dashed var(--border-color)',
  borderRadius: '8px',
  lineHeight: '1.4',
};

const watchlistItemStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  padding: '0.6rem 0.8rem',
  borderRadius: '8px',
  border: '1px solid transparent',
  cursor: 'pointer',
  transition: 'all 0.2s',
};

const deleteWatchlistBtnStyle = {
  background: 'none',
  border: 'none',
  color: 'var(--text-muted)',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  transition: 'color 0.2s',
};

const footerStyle = {
  padding: '1.25rem',
  borderTop: '1px solid var(--border-color)',
};

const settingsBtnStyle = {
  width: '100%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '0.5rem',
  padding: '0.65rem',
  backgroundColor: 'rgba(255,255,255,0.03)',
  border: '1px solid var(--border-color)',
  borderRadius: '8px',
  color: 'var(--text-secondary)',
  fontFamily: 'var(--font-family)',
  fontSize: '0.8rem',
  fontWeight: '600',
  cursor: 'pointer',
  transition: 'all 0.2s',
};
