import React, { useState, useEffect } from 'react';
import { calculateStockFairValue, calculateCryptoFairValue } from '../services/financeApi';
import { ChevronDown, ChevronUp, Sliders, Info, ShieldAlert, Sparkles } from 'lucide-react';

export default function FairValuePanel({ data, onCalculatedValuesChange }) {
  const { price, isCrypto, metrics, symbol } = data;

  // Parámetros modificables de la valoración
  const [params, setParams] = useState({});
  const [expandedModel, setExpandedModel] = useState(null);

  // Inicializar parámetros cuando cambia el activo
  useEffect(() => {
    if (metrics) {
      setParams({
        growthRate: metrics.growthRate || 10.0,
        discountRate: metrics.discountRate || 8.5,
        targetPE: metrics.targetPE || 20.0,
        targetPB: metrics.targetPB || 3.0,
        dividendGrowthRate: metrics.dividendGrowthRate || 5.0,
        riskFreeRate: metrics.riskFreeRate || 4.2,
        
        // Crypto params
        activeAddresses: metrics.activeAddresses || 500000,
        miningCost: metrics.miningCost || (price * 0.75),
        stockToFlow: metrics.stockToFlow || 45.0,
        nvtRatio: metrics.nvtRatio || 35.0
      });
      setExpandedModel(null);
    }
  }, [symbol, metrics]);

  if (!metrics) return null;

  // Combinar métricas base con parámetros locales modificados por el usuario
  const activeMetrics = {
    ...metrics,
    ...params
  };

  // Calcular la valoración
  const valuation = isCrypto 
    ? calculateCryptoFairValue(activeMetrics, price)
    : calculateStockFairValue(activeMetrics, price);

  // Compartir el valor calculado con el componente principal (para el Agente de Bolsa IA)
  useEffect(() => {
    if (onCalculatedValuesChange) {
      onCalculatedValuesChange(valuation);
    }
  }, [params, symbol]);

  const { averageFairValue, upsidePercent, lowRange, highRange, uncertainty, models } = valuation;

  // Calcular posición de la aguja en la línea de calor (entre 5% y 95%)
  const getPointerPosition = () => {
    if (price <= lowRange) {
      return 5;
    }
    if (price >= highRange) {
      return 95;
    }
    // Interpolación
    const range = highRange - lowRange;
    return 5 + ((price - lowRange) / range) * 90;
  };

  // Clasificación del precio
  const getPriceStatus = () => {
    if (upsidePercent > 15) return { text: "Subvaluado", color: "var(--color-green)", glow: "var(--color-green-glow)" };
    if (upsidePercent < -15) return { text: "Sobrevaluado", color: "var(--color-red)", glow: "var(--color-red-glow)" };
    return { text: "Precio Justo", color: "var(--color-yellow)", glow: "var(--color-yellow-glow)" };
  };

  const status = getPriceStatus();

  // Calcular Salud Financiera basada en ratios
  const getHealthScore = () => {
    if (isCrypto) {
      // Puntuación cripto basada en NVT y Stock-To-Flow
      const nvtScore = activeMetrics.nvtRatio < 40 ? 40 : 20;
      const s2fScore = activeMetrics.stockToFlow > 40 ? 45 : 30;
      return nvtScore + s2fScore + 15;
    }
    
    // Puntuación acciones
    let score = 50; // base
    if (activeMetrics.peRatio < 25) score += 15;
    else if (activeMetrics.peRatio > 45) score -= 10;
    
    if (activeMetrics.pbRatio < 4.0) score += 15;
    
    if (activeMetrics.beta < 1.2) score += 10;
    else score -= 5;

    if (activeMetrics.dividendPerShare > 0) score += 10;

    return Math.min(100, Math.max(10, score));
  };

  const healthScore = getHealthScore();
  const getHealthLabel = (score) => {
    if (score >= 80) return { text: "Excelente", color: "var(--color-green)" };
    if (score >= 60) return { text: "Saludable", color: "var(--color-blue)" };
    return { text: "Moderado", color: "var(--color-yellow)" };
  };
  const health = getHealthLabel(healthScore);

  const toggleExpand = (index) => {
    setExpandedModel(expandedModel === index ? null : index);
  };

  const handleParamChange = (key, value) => {
    setParams(prev => ({
      ...prev,
      [key]: parseFloat(value)
    }));
  };

  return (
    <div style={panelContainerStyle} className="card">
      <div style={panelHeaderStyle}>
        <div style={titleAreaStyle}>
          <Sparkles size={18} color="var(--color-green)" />
          <h2 style={panelTitleStyle}>Valor Razonable (Fair Value)</h2>
        </div>
        <span style={sourceBadgeStyle}>Investing PRO Model</span>
      </div>

      {/* Grid de 3 Columnas superiores */}
      <div style={summaryGridStyle}>
        
        {/* Caja de Valor Razonable */}
        <div style={summaryCardStyle}>
          <span style={summaryLabelStyle}>VALOR RAZONABLE</span>
          <span style={{ ...summaryValueStyle, color: status.color }}>
            ${averageFairValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
          <div style={{ ...upsideBadgeStyle, color: status.color, backgroundColor: status.glow }}>
            {upsidePercent >= 0 ? `Subida de +${upsidePercent}%` : `Sobrecosto de ${upsidePercent}%`}
          </div>
        </div>

        {/* Caja de Salud Financiera */}
        <div style={summaryCardStyle}>
          <span style={summaryLabelStyle}>SALUD FINANCIERA</span>
          <span style={{ ...summaryValueStyle, color: health.color }}>
            {healthScore}/100
          </span>
          <div style={{ ...upsideBadgeStyle, color: health.color, backgroundColor: 'rgba(255,255,255,0.03)' }}>
            Estado: {health.text}
          </div>
        </div>

        {/* Caja de Incertidumbre */}
        <div style={summaryCardStyle}>
          <span style={summaryLabelStyle}>INCERTIDUMBRE</span>
          <span style={{ 
            ...summaryValueStyle, 
            color: uncertainty === "Baja" ? "var(--color-green)" : uncertainty === "Media" ? "var(--color-yellow)" : "var(--color-red)"
          }}>{uncertainty}</span>
          <div style={upsideBadgeStyle}>
            Basado en Beta y Volatilidad
          </div>
        </div>

      </div>

      {/* Línea de Calor (Heatmap Slider) */}
      <div style={heatmapSectionStyle}>
        <h3 style={sectionTitleStyle}>Espectro de Valoración de Precio</h3>
        
        <div className="heatmap-track">
          {/* Indicador de posición de precio actual */}
          <div 
            className="heatmap-pointer" 
            style={{ left: `${getPointerPosition()}%` }}
            title={`Precio actual: $${price}`}
          ></div>
        </div>

        <div className="range-labels">
          <div style={rangeLabelItemStyle}>
            <span>Rango Bajo</span>
            <strong style={rangeValStyle}>${lowRange.toLocaleString()}</strong>
          </div>
          <div style={{ ...rangeLabelItemStyle, alignItems: 'center' }}>
            <span style={{ color: status.color, fontWeight: '700' }}>Precio Actual</span>
            <strong style={{ color: '#ffffff', fontSize: '0.9rem' }}>${price.toLocaleString()}</strong>
          </div>
          <div style={{ ...rangeLabelItemStyle, alignItems: 'flex-end' }}>
            <span>Rango Alto</span>
            <strong style={rangeValStyle}>${highRange.toLocaleString()}</strong>
          </div>
        </div>

        <div style={{
          ...statusBannerStyle,
          backgroundColor: status.glow,
          borderColor: status.color
        }}>
          <Info size={14} color={status.color} />
          <span style={{ color: status.color, fontSize: '0.8rem', fontWeight: '500' }}>
            El precio actual de <strong>${price.toLocaleString()}</strong> se encuentra <strong>{status.text.toLowerCase()}</strong> en relación a su valor razonable de <strong>${averageFairValue.toLocaleString()}</strong>.
          </span>
        </div>
      </div>

      {/* Desglose de Modelos Individuales */}
      <div style={modelsSectionStyle}>
        <h3 style={sectionTitleStyle}>
          <Sliders size={14} style={{ marginRight: '6px' }} />
          Modelos de Valoración Utilizados ({models.filter(m=>!m.disabled).length})
        </h3>
        
        <div style={modelsListStyle}>
          {models.map((model, idx) => {
            const isExpanded = expandedModel === idx;
            const modelUpside = model.value > 0 ? (((model.value - price) / price) * 100).toFixed(1) : 0;
            const modelIsUp = modelUpside >= 0;

            return (
              <div 
                key={model.name} 
                style={{
                  ...modelRowStyle,
                  borderColor: isExpanded ? 'var(--color-green)' : 'var(--border-color)',
                  opacity: model.disabled ? 0.5 : 1
                }}
              >
                {/* Cabecera del Acordeón del Modelo */}
                <div 
                  onClick={() => !model.disabled && toggleExpand(idx)}
                  style={{
                    ...modelRowHeaderStyle,
                    cursor: model.disabled ? 'not-allowed' : 'pointer'
                  }}
                >
                  <div style={modelNameBlockStyle}>
                    <span style={modelNameStyle}>{model.name}</span>
                    <span style={modelDescStyle}>{model.description}</span>
                  </div>
                  
                  <div style={modelResultBlockStyle}>
                    {!model.disabled ? (
                      <>
                        <span style={modelValStyle}>${model.value.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                        <span style={{
                          ...modelUpsideStyle,
                          color: modelIsUp ? 'var(--color-green)' : 'var(--color-red)'
                        }}>
                          {modelIsUp ? `+${modelUpside}%` : `${modelUpside}%`}
                        </span>
                      </>
                    ) : (
                      <span style={{ ...modelValStyle, fontSize: '0.75rem', color: 'var(--text-muted)' }}>No Aplicable</span>
                    )}
                    {!model.disabled && (isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />)}
                  </div>
                </div>

                {/* Formulario de Ajuste de Parámetros del Modelo */}
                {isExpanded && !model.disabled && (
                  <div style={modelExpandedAreaStyle}>
                    <h4 style={paramTitleStyle}>Ajustar Variables del Modelo</h4>
                    
                    <div style={paramsGridStyle}>
                      {Object.keys(model.params).map((pKey) => {
                        const val = params[pKey];
                        
                        // Rangos de sliders según el tipo de variable
                        let min = 0, max = 100, step = 0.1, label = pKey;
                        
                        if (pKey === 'growthRate') { min = -10; max = 50; step = 0.5; label = "Tasa de Crecimiento Anual (%)"; }
                        else if (pKey === 'discountRate') { min = 4; max = 20; step = 0.5; label = "Tasa de Descuento / WACC (%)"; }
                        else if (pKey === 'targetPE') { min = 5; max = 80; step = 0.5; label = "Múltiplo PER Objetivo (x)"; }
                        else if (pKey === 'targetPB') { min = 0.5; max = 50; step = 0.2; label = "Múltiplo Libro PBR Objetivo (x)"; }
                        else if (pKey === 'dividendGrowthRate') { min = 0; max = 20; step = 0.5; label = "Crecimiento Dividendos (%)"; }
                        else if (pKey === 'riskFreeRate') { min = 1; max = 10; step = 0.1; label = "Rendimiento Bono Libre Riesgo (%)"; }
                        else if (pKey === 'activeAddresses') { min = 10000; max = 5000000; step = 10000; label = "Direcciones Activas Diarias"; }
                        else if (pKey === 'miningCost') { min = price * 0.2; max = price * 2; step = 10; label = "Coste Producción Red ($)"; }
                        else if (pKey === 'stockToFlow') { min = 10; max = 150; step = 1; label = "Ratio Stock-To-Flow"; }
                        else if (pKey === 'nvtRatio') { min = 5; max = 100; step = 0.5; label = "Ratio NVT Transaccional"; }

                        return (
                          <div key={pKey} style={paramControlStyle}>
                            <div style={paramLabelRowStyle}>
                              <span style={paramLabelStyle}>{label}</span>
                              <span style={paramValueSpanStyle}>
                                {pKey === 'activeAddresses' 
                                  ? val.toLocaleString() 
                                  : pKey === 'miningCost' 
                                    ? `$${val.toLocaleString()}` 
                                    : pKey.includes('PE') || pKey.includes('PB') || pKey.includes('Flow') || pKey.includes('nvt')
                                      ? `${val}` 
                                      : `${val}%`
                                }
                              </span>
                            </div>
                            <input
                              type="range"
                              min={min}
                              max={max}
                              step={step}
                              value={val}
                              onChange={(e) => handleParamChange(pKey, e.target.value)}
                              style={sliderInputStyle}
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// Estilos
const panelContainerStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '1.5rem',
  gridColumn: 'span 12',
};

const panelHeaderStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  borderBottom: '1px solid rgba(255, 255, 255, 0.03)',
  paddingBottom: '0.75rem',
};

const titleAreaStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '0.5rem',
};

const panelTitleStyle = {
  fontSize: '1.1rem',
  fontWeight: '700',
  color: '#ffffff',
};

const sourceBadgeStyle = {
  fontSize: '0.65rem',
  fontWeight: '700',
  color: 'var(--color-green)',
  backgroundColor: 'var(--color-green-glow)',
  padding: '0.2rem 0.5rem',
  borderRadius: '4px',
  textTransform: 'uppercase',
};

const summaryGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
  gap: '1rem',
};

const summaryCardStyle = {
  backgroundColor: 'rgba(0,0,0,0.2)',
  border: '1px solid var(--border-color)',
  borderRadius: '8px',
  padding: '1rem',
  display: 'flex',
  flexDirection: 'column',
  gap: '0.25rem',
};

const summaryLabelStyle = {
  fontSize: '0.65rem',
  fontWeight: '700',
  color: 'var(--text-secondary)',
  letterSpacing: '0.05em',
};

const summaryValueStyle = {
  fontSize: '1.4rem',
  fontWeight: '800',
  letterSpacing: '-0.02em',
};

const upsideBadgeStyle = {
  fontSize: '0.7rem',
  fontWeight: '600',
  padding: '0.15rem 0.4rem',
  borderRadius: '4px',
  alignSelf: 'flex-start',
  marginTop: '0.25rem',
};

const heatmapSectionStyle = {
  padding: '1.25rem',
  backgroundColor: 'rgba(0,0,0,0.15)',
  border: '1px solid rgba(255,255,255,0.01)',
  borderRadius: '8px',
};

const sectionTitleStyle = {
  fontSize: '0.8rem',
  fontWeight: '700',
  color: 'var(--text-secondary)',
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  display: 'flex',
  alignItems: 'center',
  marginBottom: '0.5rem',
};

const rangeLabelItemStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '0.15rem',
};

const rangeValStyle = {
  color: 'var(--text-primary)',
  fontSize: '0.8rem',
};

const statusBannerStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '0.5rem',
  padding: '0.75rem',
  borderRadius: '6px',
  border: '1px solid',
  marginTop: '1.25rem',
};

const modelsSectionStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '0.75rem',
};

const modelsListStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '0.75rem',
};

const modelRowStyle = {
  border: '1px solid var(--border-color)',
  borderRadius: '8px',
  backgroundColor: 'rgba(255,255,255,0.01)',
  overflow: 'hidden',
  transition: 'border-color 0.2s',
};

const modelRowHeaderStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  padding: '0.75rem 1rem',
};

const modelNameBlockStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '0.15rem',
};

const modelNameStyle = {
  fontSize: '0.85rem',
  fontWeight: '600',
  color: '#ffffff',
};

const modelDescStyle = {
  fontSize: '0.7rem',
  color: 'var(--text-muted)',
};

const modelResultBlockStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '0.75rem',
};

const modelValStyle = {
  fontSize: '0.9rem',
  fontWeight: '700',
  color: 'var(--text-primary)',
};

const modelUpsideStyle = {
  fontSize: '0.75rem',
  fontWeight: '700',
  backgroundColor: 'rgba(0,0,0,0.2)',
  padding: '0.15rem 0.4rem',
  borderRadius: '4px',
};

const modelExpandedAreaStyle = {
  padding: '1rem',
  backgroundColor: 'rgba(0,0,0,0.25)',
  borderTop: '1px solid var(--border-color)',
  animation: 'fadeIn 0.2s ease-out',
};

const paramTitleStyle = {
  fontSize: '0.75rem',
  fontWeight: '700',
  color: 'var(--color-green)',
  textTransform: 'uppercase',
  marginBottom: '0.75rem',
};

const paramsGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
  gap: '1rem',
};

const paramControlStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '0.35rem',
};

const paramLabelRowStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
};

const paramLabelStyle = {
  fontSize: '0.75rem',
  color: 'var(--text-secondary)',
  fontWeight: '500',
};

const paramValueSpanStyle = {
  fontSize: '0.75rem',
  color: 'var(--text-primary)',
  fontWeight: '700',
};

const sliderInputStyle = {
  width: '100%',
  cursor: 'pointer',
  accentColor: 'var(--color-green)',
};
