import React, { useState, useEffect } from 'react';
import { X, Key, Info, Check, RotateCcw, Moon, Sun } from 'lucide-react';

export default function SettingsModal({ currentTheme, onThemeChange, onApiSettingsApplied, onClose }) {
  const [apiKey, setApiKey] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const key = localStorage.getItem('fmp_api_key') || '';
    setApiKey(key);
  }, []);

  const handleSave = (e) => {
    e.preventDefault();
    if (apiKey.trim()) {
      localStorage.setItem('fmp_api_key', apiKey.trim());
    } else {
      localStorage.removeItem('fmp_api_key');
    }
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      onApiSettingsApplied?.();
      onClose();
    }, 1000);
  };

  const handleReset = () => {
    localStorage.removeItem('fmp_api_key');
    setApiKey('');
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      onApiSettingsApplied?.();
      onClose();
    }, 1000);
  };

  return (
    <div className="modal-overlay" style={overlayStyle}>
      <div className="modal-content" style={modalContentStyle}>
        
        {/* Header */}
        <div style={modalHeaderStyle}>
          <div style={titleWrapperStyle}>
            <Key size={18} color="var(--color-green)" />
            <h3 style={modalTitleStyle}>Configuración de API</h3>
          </div>
          <button onClick={onClose} style={closeBtnStyle}>
            <X size={18} />
          </button>
        </div>

        {/* Info */}
        <div style={infoBoxStyle}>
          <Info size={16} color="var(--color-blue)" style={{ flexShrink: 0 }} />
          <p style={infoTextStyle}>
            Para habilitar el análisis fundamental en tiempo real de cualquier acción del mundo, puedes registrarte en 
            <a href="https://site.financialmodelingprep.com/developer/docs" target="_blank" rel="noreferrer" style={linkStyle}> Financial Modeling Prep</a> y obtener una API key gratuita (límite de 250 peticiones diarias).
          </p>
        </div>

        <p style={fallbackInfoStyle}>
          * Si dejas este campo en blanco o agotas el límite de peticiones, el sistema utilizará de forma automática a <strong>Yahoo Finance</strong> mediante proxies de CORS y datos <strong>Mock de alta fidelidad</strong> para acciones populares.
        </p>

        <div style={themeSectionStyle}>
          <div style={themeHeaderStyle}>
            <span style={labelStyle}>Tema de visualización</span>
            <span style={themeHintStyle}>Se aplica al instante y queda guardado para futuras visitas.</span>
          </div>

          <div style={themeToggleRowStyle}>
            <button
              type="button"
              onClick={() => onThemeChange('light')}
              style={{
                ...themeOptionStyle,
                ...(currentTheme === 'light' ? activeThemeOptionStyle : {}),
              }}
            >
              <Sun size={16} />
              <span>Modo claro</span>
            </button>

            <button
              type="button"
              onClick={() => onThemeChange('dark')}
              style={{
                ...themeOptionStyle,
                ...(currentTheme === 'dark' ? activeThemeOptionStyle : {}),
              }}
            >
              <Moon size={16} />
              <span>Modo oscuro</span>
            </button>
          </div>
        </div>

        {/* Formulario */}
        <form onSubmit={handleSave} style={formStyle}>
          <div style={formGroupStyle}>
            <label htmlFor="apiKeyInput" style={labelStyle}>Financial Modeling Prep API Key:</label>
            <input
              id="apiKeyInput"
              type="text"
              placeholder="Ingresa tu apikey aquí..."
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              style={inputStyle}
            />
          </div>

          <div style={actionsStyle}>
            <button 
              type="button" 
              onClick={handleReset} 
              style={resetBtnStyle}
              title="Restablecer a Yahoo Finance y Mock Data"
            >
              <RotateCcw size={16} />
              <span>Restablecer</span>
            </button>

            <button type="submit" style={saveBtnStyle}>
              {saved ? <Check size={16} /> : null}
              <span>{saved ? 'Guardado' : 'Guardar y Aplicar'}</span>
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}

const overlayStyle = {
  position: 'fixed',
  top: 0,
  left: 0,
  width: '100vw',
  height: '100vh',
  backgroundColor: 'rgba(0, 0, 0, 0.8)',
  backdropFilter: 'blur(8px)',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  zIndex: 1000,
};

const modalContentStyle = {
  backgroundColor: 'var(--bg-card)',
  border: '1px solid var(--border-color)',
  borderRadius: '16px',
  width: '90%',
  maxWidth: '480px',
  padding: '1.5rem',
  boxShadow: 'var(--shadow-lg)',
  display: 'flex',
  flexDirection: 'column',
  gap: '1.25rem',
};

const modalHeaderStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
};

const titleWrapperStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '0.5rem',
};

const modalTitleStyle = {
  fontSize: '1.1rem',
  fontWeight: '700',
  color: 'var(--text-primary)',
};

const closeBtnStyle = {
  background: 'none',
  border: 'none',
  color: 'var(--text-muted)',
  cursor: 'pointer',
  padding: '0.25rem',
};

const infoBoxStyle = {
  display: 'flex',
  gap: '0.75rem',
  padding: '0.85rem',
  backgroundColor: 'rgba(59, 130, 246, 0.08)',
  border: '1px solid rgba(59, 130, 246, 0.2)',
  borderRadius: '8px',
};

const infoTextStyle = {
  fontSize: '0.75rem',
  color: 'var(--text-secondary)',
  lineHeight: '1.4',
};

const linkStyle = {
  color: 'var(--color-blue)',
  textDecoration: 'underline',
  fontWeight: '600',
};

const fallbackInfoStyle = {
  fontSize: '0.7rem',
  color: 'var(--text-muted)',
  lineHeight: '1.4',
};

const themeSectionStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '0.85rem',
  padding: '0.95rem',
  backgroundColor: 'rgba(255,255,255,0.03)',
  border: '1px solid var(--border-color)',
  borderRadius: '10px',
};

const themeHeaderStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '0.25rem',
};

const themeHintStyle = {
  fontSize: '0.72rem',
  color: 'var(--text-muted)',
  lineHeight: '1.4',
};

const themeToggleRowStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  gap: '0.75rem',
};

const themeOptionStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '0.5rem',
  padding: '0.8rem 0.9rem',
  backgroundColor: 'transparent',
  border: '1px solid var(--border-color)',
  borderRadius: '10px',
  color: 'var(--text-secondary)',
  fontFamily: 'var(--font-family)',
  fontSize: '0.8rem',
  fontWeight: '700',
  cursor: 'pointer',
  transition: 'all 0.2s ease',
};

const activeThemeOptionStyle = {
  color: 'var(--text-primary)',
  backgroundColor: 'var(--color-green-glow)',
  borderColor: 'var(--color-green)',
  boxShadow: '0 0 0 1px rgba(16, 185, 129, 0.15)',
};

const formStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '1.25rem',
};

const formGroupStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '0.4rem',
};

const labelStyle = {
  fontSize: '0.8rem',
  fontWeight: '600',
  color: 'var(--text-secondary)',
};

const inputStyle = {
  width: '100%',
  padding: '0.65rem 0.8rem',
  backgroundColor: 'rgba(0,0,0,0.3)',
  border: '1px solid var(--border-color)',
  borderRadius: '8px',
  color: 'var(--text-primary)',
  fontFamily: 'var(--font-family)',
  fontSize: '0.85rem',
  outline: 'none',
  transition: 'border-color 0.2s',
};

const actionsStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  gap: '1rem',
  marginTop: '0.5rem',
};

const resetBtnStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '0.4rem',
  padding: '0.6rem 1rem',
  backgroundColor: 'transparent',
  border: '1px solid var(--border-color)',
  borderRadius: '8px',
  color: 'var(--text-secondary)',
  fontFamily: 'var(--font-family)',
  fontSize: '0.8rem',
  fontWeight: '600',
  cursor: 'pointer',
  transition: 'all 0.2s',
};

const saveBtnStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '0.4rem',
  padding: '0.6rem 1.2rem',
  backgroundColor: 'var(--color-green)',
  color: '#000000',
  border: 'none',
  borderRadius: '8px',
  fontFamily: 'var(--font-family)',
  fontSize: '0.8rem',
  fontWeight: '700',
  cursor: 'pointer',
  transition: 'all 0.2s',
  flex: 1,
};
