import React, { useState, useEffect, useRef } from 'react';
import { Send, Bot, ShieldCheck, HelpCircle, ArrowUpRight, ArrowDownRight, MessageSquareCode } from 'lucide-react';

export default function AIAgentPanel({ data, calculatedValues }) {
  const { symbol, name, price, isCrypto, metrics } = data;
  const [inputMessage, setInputMessage] = useState('');
  const [chatHistory, setChatHistory] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef(null);
  const shouldAutoScrollRef = useRef(false);

  const averageFairValue = calculatedValues?.averageFairValue || price;
  const upsidePercent = calculatedValues?.upsidePercent || 0;
  const uncertainty = calculatedValues?.uncertainty || "Media";
  const models = calculatedValues?.models || [];

  // 1. Obtener Consenso e Indicaciones
  const getConsensus = () => {
    if (isCrypto) {
      if (upsidePercent > 15) return { rec: "COMPRAR", color: "var(--color-green)", desc: "Se observa un fuerte descuento en relación a la adopción histórica de red." };
      if (upsidePercent < -15) return { rec: "VENDER / EVITAR", color: "var(--color-red)", desc: "Activo sobrecomprado basado en múltiplos de transacciones en cadena." };
      return { rec: "MANTENER", color: "var(--color-yellow)", desc: "El precio se encuentra en balance con los modelos de escasez." };
    }

    if (upsidePercent > 15) return { rec: "COMPRAR (Subvaluada)", color: "var(--color-green)", desc: "Fuerte margen de seguridad. Los flujos de efectivo respaldan precios mayores." };
    if (upsidePercent < -15) return { rec: "VENDER (Sobrevaluada)", color: "var(--color-red)", desc: "Múltiplos PER/PBR excesivos para la tasa de crecimiento actual." };
    return { rec: "MANTENER", color: "var(--color-yellow)", desc: "Valoración en línea con el promedio histórico del mercado." };
  };

  const consensus = getConsensus();

  // 2. Tesis de Inversión Estructurada
  const getThesis = () => {
    if (isCrypto) {
      return `Nuestros modelos valoran a ${name} (${symbol}) en un promedio justo de $${averageFairValue.toLocaleString()}. El precio de mercado actual es $${price.toLocaleString()}. Esto representa un margen de ${upsidePercent}%. Dado el perfil, recomendamos acumulación defensiva considerando el coste de minería de $${metrics.miningCost?.toLocaleString()} como soporte principal.`;
    }
    return `La tesis de inversión para ${name} se fundamenta en un Valor Razonable estimado de $${averageFairValue.toLocaleString()} frente a los $${price.toLocaleString()} de mercado. Con un margen de ganancia de ${upsidePercent}%, la empresa ofrece un ${upsidePercent > 10 ? 'atractivo margen de seguridad' : 'margen ajustado'}. Su beta de ${metrics.beta} y salud financiera indican un perfil sólido para portafolios de ${metrics.beta > 1.2 ? 'crecimiento y volatilidad' : 'valor y estabilidad'}.`;
  };

  // Inicializar Chat al cambiar de símbolo
  useEffect(() => {
    setChatHistory([
      {
        id: 1,
        sender: 'agent',
        text: `Hola, soy tu **Agente de Bolsa AI**. He analizado los datos fundamentales y técnicos de **${name} (${symbol})**. \n\n* **Precio Justo Promedio**: $${averageFairValue.toLocaleString()} \n* **Situación de Precio**: ${upsidePercent >= 0 ? `Subvaluado (+${upsidePercent}% de subida)` : `Sobrevaluado (${upsidePercent}% de prima)`} \n* **Consenso**: **${consensus.rec}**\n\n¿Tienes alguna duda sobre los modelos de valoración utilizados o sobre el balance de esta empresa? Escríbeme abajo o selecciona una de las preguntas frecuentes.`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
    shouldAutoScrollRef.current = false;
  }, [symbol]);

  // Scroll automático en el chat
  useEffect(() => {
    if (!shouldAutoScrollRef.current) return;
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [chatHistory, isTyping]);

  // Preguntas sugeridas rápidas
  const SUGGESTED_QUESTIONS = [
    `¿Es buen momento para comprar ${symbol}?`,
    `¿Cómo se calculó el modelo DCF de ${symbol}?`,
    `¿Cuáles son los principales riesgos de invertir en ${symbol}?`,
    `¿Cuál es el soporte del costo de producción?`
  ];

  // 3. Motor de Respuestas de Inteligencia de Bolsa (Simula un analista real)
  const getAgentResponse = (userText) => {
    const text = userText.toLowerCase();
    
    // Buscar modelos
    const dcfModel = models.find(m => m.name.includes("DCF"));
    const grahamModel = models.find(m => m.name.includes("Graham"));
    const peModel = models.find(m => m.name.includes("P/E") || m.name.includes("PER"));
    const pbModel = models.find(m => m.name.includes("P/B") || m.name.includes("Libro"));
    const ddmModel = models.find(m => m.name.includes("Dividendos") || m.name.includes("DDM"));

    if (text.includes("comprar") || text.includes("inversión") || text.includes("buena") || text.includes("compra")) {
      return `Analizando el consenso fundamental para **${symbol}**:
      \n* **Recomendación**: **${consensus.rec}**
      \n* **Precio Objetivo Medio**: $${averageFairValue.toLocaleString()} (Precio de mercado: $${price.toLocaleString()})
      \n* **Margen de Ganancia**: ${upsidePercent}%
      \n${isCrypto ? 
        `En criptomonedas, comprar requiere evaluar el efecto red. El modelo Metcalfe nos indica que con ${metrics.activeAddresses.toLocaleString()} direcciones activas, el soporte teórico del activo se sitúa alrededor de la zona de su coste de minería/producción ($${metrics.miningCost.toLocaleString()}).` :
        `Para acciones tradicionales, un margen de subida superior al 15% representa una señal de compra fuerte bajo la metodología Graham. Con un PER actual de ${metrics.peRatio}x comparado con nuestro PER objetivo de ${metrics.targetPE}x, la acción tiene espacio de expansión de múltiplos si cumple su crecimiento proyectado del ${metrics.growthRate}% anual.`
      }`;
    }

    if (text.includes("dcf") || text.includes("flujos") || text.includes("caja") || text.includes("descuento")) {
      if (isCrypto) {
        return `El modelo de Flujos de Caja Descontados (DCF) **no se aplica directamente a criptomonedas** como ${symbol} debido a que no generan flujos de efectivo operativos ni dividendos. En su lugar, hemos implementado el modelo **Stock-to-Flow** que simula la escasez, y la **Ley de Metcalfe** para evaluar el tamaño de la red.`;
      }
      return `El modelo **DCF** proyecta los flujos de caja libres de **${symbol}** a 5 años utilizando las siguientes variables ajustables:
      \n1. **Tasa de Crecimiento de FCF**: **${metrics.growthRate}%** (Crecimiento estimado anual de las ganancias).
      \n2. **Tasa de Descuento (WACC)**: **${metrics.discountRate}%** (El costo de capital promedio ponderado de la empresa).
      \n* **Resultado del Modelo DCF**: **$${dcfModel?.value?.toLocaleString() || 'N/A'}**
      \n* **Explicación**: Descontamos los flujos proyectados al presente y sumamos un "Valor Terminal" perpetuo con crecimiento de largo plazo del 3%. Si crees que la empresa crecerá más rápido, desliza la tasa de crecimiento hacia arriba en el panel de modelos para ver cómo incrementa su precio objetivo.`;
    }

    if (text.includes("riesgo") || text.includes("beta") || text.includes("volatilidad") || text.includes("caída")) {
      return `Evaluación de Riesgo y Seguridad para **${symbol}**:
      \n* **Nivel de Incertidumbre**: **${uncertainty}**
      \n* **Beta Histórico**: **${metrics.beta || 'N/A'}** (Beta de 1.0 representa volatilidad idéntica al mercado general; superior a 1.0 es más volátil).
      \n${isCrypto ? 
        `Al ser un criptoactivo, la volatilidad implícita es muy elevada (Alta). El mayor riesgo es regulatorio y de pérdida de tracción de red. Un ratio NVT de ${metrics.nvtRatio} indica que el volumen transaccional de la blockchain debe aumentar para respaldar las valuaciones actuales.` :
        `La empresa tiene una volatilidad moderada. Los mayores riesgos operativos radican en la tasa de WACC aplicada (tasa de descuento). Si las tasas de interés de los bancos centrales suben, la tasa WACC de ${metrics.discountRate}% aumentará, reduciendo el valor presente de los flujos futuros.`
      }`;
    }

    if (text.includes("graham") || text.includes("benjamin")) {
      if (isCrypto) {
        return `La fórmula de Benjamin Graham **no aplica a criptomonedas** ya que se basa en las ganancias por acción (EPS). Para ${symbol} usamos modelos cuantitativos alternativos.`;
      }
      return `La fórmula modificada de **Benjamin Graham** para **${symbol}** es:
      \n\`Valor = (EPS * (8.5 + 2 * g) * 4.4) / Y\`
      \n* **EPS (Ganancia por Acción)**: $${metrics.eps}
      \n* **g (Tasa Crecimiento)**: ${metrics.growthRate}%
      \n* **Y (Rendimiento Bono AAA)**: ${metrics.riskFreeRate}%
      \n* **Resultado del Graham**: **$${grahamModel?.value?.toLocaleString()}**
      \nGraham diseñó esta fórmula para buscar acciones de valor sólidas con flujos estables y bajo riesgo de quiebra.`;
    }

    if (text.includes("soporte") || text.includes("mineria") || text.includes("costo") || text.includes("producción")) {
      if (isCrypto) {
        return `El **Costo de Producción** (electricidad + hardware de minería) para **${symbol}** es de **$${metrics.miningCost.toLocaleString()}**. Históricamente, el precio de mercado rara vez cotiza por debajo del coste de producción durante períodos prolongados, ya que los mineros apagan máquinas, disminuyendo la dificultad y ajustando la oferta. Funciona como un soporte macroeconómico crítico.`;
      }
      return `Para acciones tradicionales, no existe un coste de minería. Sin embargo, su **Valor Contable en Libros (Book Value)** es de **$${metrics.bookValuePerShare}** por acción. Esto representa el valor neto de los activos de la empresa en balance si se liquidaran hoy.`;
    }

    // Por defecto, análisis general
    return `Para **${symbol}** (${name}), el promedio de nuestros modelos financieros da un precio justo de **$${averageFairValue.toLocaleString()}** frente a **$${price.toLocaleString()}** de cotización. 
    \n* **DCF**: $${dcfModel?.value?.toLocaleString() || 'N/A'}
    \n* **Graham**: $${grahamModel?.value?.toLocaleString() || 'N/A'}
    \n* **Múltiplo PER**: $${peModel?.value?.toLocaleString() || 'N/A'}
    \n* **Múltiplo Libro PBR**: $${pbModel?.value?.toLocaleString() || 'N/A'}
    \n${metrics.dividendPerShare > 0 ? `* **Modelo Dividendos DDM**: $${ddmModel?.value?.toLocaleString()}` : '* **DDM**: N/A (no paga dividendos)'}
    \n¿Te gustaría ajustar alguno de los parámetros de crecimiento o tasas de interés de estos modelos?`;
  };

  const handleSendMessage = (messageText) => {
    const textToSend = messageText || inputMessage;
    if (!textToSend.trim()) return;
    shouldAutoScrollRef.current = true;

    // Agregar mensaje del usuario
    const userMsg = {
      id: Date.now(),
      sender: 'user',
      text: textToSend,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatHistory(prev => [...prev, userMsg]);
    setInputMessage('');
    setIsTyping(true);

    // Responder con retraso para simular "pensamiento"
    setTimeout(() => {
      const responseText = getAgentResponse(textToSend);
      const agentMsg = {
        id: Date.now() + 1,
        sender: 'agent',
        text: responseText,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setChatHistory(prev => [...prev, agentMsg]);
      setIsTyping(false);
    }, 850);
  };

  return (
    <div style={containerGridStyle}>
      {/* Columna Izquierda: Tesis y Scorecard */}
      <div style={scorecardColStyle} className="card scorecard-col">
        <div style={titleHeaderStyle}>
          <ShieldCheck size={18} color="var(--color-green)" />
          <h3 style={sectionTitleStyle}>Scorecard del Agente de Bolsa</h3>
        </div>

        <div style={scorecardGridStyle}>
          <div style={recBoxStyle}>
            <span style={recLabelStyle}>RECOMENDACIÓN DE AGENTE</span>
            <span style={{ ...recValStyle, color: consensus.color }}>{consensus.rec}</span>
          </div>

          <div style={thesisBoxStyle}>
            <span style={recLabelStyle}>TESIS DE INVERSIÓN RESUMIDA</span>
            <p style={thesisParagraphStyle}>{getThesis()}</p>
          </div>
        </div>

        <div style={consensusBannerStyle}>
          <span style={consensusTitleStyle}>INDICADORES FRENTE AL PRECIO ACTUAL</span>
          <div style={indicatorRowStyle}>
            {models.map(m => {
              if (m.disabled) return null;
              const isLower = price < m.value;
              return (
                <div key={m.name} style={indicatorItemStyle}>
                  <span style={indicatorNameStyle}>{m.name.split(' (')[0]}</span>
                  <div style={{
                    ...indicatorValueBadgeStyle,
                    color: isLower ? 'var(--color-green)' : 'var(--color-red)',
                    backgroundColor: isLower ? 'var(--color-green-glow)' : 'var(--color-red-glow)'
                  }}>
                    {isLower ? 'Descuento' : 'Sobrecosto'}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Columna Derecha: Chatbot Financiero */}
      <div style={chatColStyle} className="card chat-col">
        <div style={titleHeaderStyle}>
          <MessageSquareCode size={18} color="var(--color-green)" />
          <h3 style={sectionTitleStyle}>Consultar al Agente Financiero</h3>
        </div>

        {/* Historial de Chat */}
        <div style={chatHistoryStyle}>
          {chatHistory.map(msg => (
            <div 
              key={msg.id} 
              style={{
                ...chatBubbleContainerStyle,
                justifyContent: msg.sender === 'user' ? 'flex-end' : 'flex-start'
              }}
            >
              {msg.sender === 'agent' && (
                <div style={botAvatarStyle}>
                  <Bot size={14} color="#000000" />
                </div>
              )}
              <div style={{
                ...chatBubbleStyle,
                backgroundColor: msg.sender === 'user' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(255,255,255,0.03)',
                borderColor: msg.sender === 'user' ? 'var(--color-green)' : 'var(--border-color)',
                borderBottomRightRadius: msg.sender === 'user' ? '2px' : '10px',
                borderBottomLeftRadius: msg.sender === 'agent' ? '2px' : '10px',
              }}>
                {/* Parsear markdown básico de respuestas */}
                <p style={chatBubbleTextStyle}>
                  {msg.text.split('\n').map((line, k) => {
                    // Formatear negritas **texto**
                    let formatted = line;
                    const boldRegex = /\*\*(.*?)\*\*/g;
                    let match;
                    const elements = [];
                    let lastIndex = 0;
                    
                    while ((match = boldRegex.exec(line)) !== null) {
                      elements.push(formatted.substring(lastIndex, match.index));
                      elements.push(<strong key={match.index}>{match[1]}</strong>);
                      lastIndex = boldRegex.lastIndex;
                    }
                    elements.push(formatted.substring(lastIndex));

                    return (
                      <span key={k} style={{ display: 'block', margin: '0.2rem 0' }}>
                        {elements.length > 1 ? elements : line}
                      </span>
                    );
                  })}
                </p>
                <span style={chatBubbleTimeStyle}>{msg.time}</span>
              </div>
            </div>
          ))}

          {isTyping && (
            <div style={chatBubbleContainerStyle}>
              <div style={botAvatarStyle}>
                <Bot size={14} color="#000000" />
              </div>
              <div style={{ ...chatBubbleStyle, backgroundColor: 'rgba(255,255,255,0.02)' }}>
                <span style={typingTextStyle} className="pulse">Analizando mercados financieros...</span>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Preguntas Sugeridas */}
        <div style={suggestedQuestionsRowStyle}>
          {SUGGESTED_QUESTIONS.map(q => (
            <button 
              key={q} 
              onClick={() => handleSendMessage(q)}
              style={suggestedQuestionButtonStyle}
            >
              <HelpCircle size={12} color="var(--color-green)" />
              <span>{q}</span>
            </button>
          ))}
        </div>

        {/* Input Form */}
        <form 
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          style={inputFormStyle}
        >
          <input
            type="text"
            placeholder="Pregúntame sobre el WACC, DCF, Graham o el soporte del activo..."
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            style={chatInputStyle}
          />
          <button type="submit" style={sendBtnStyle} disabled={!inputMessage.trim()}>
            <Send size={16} />
          </button>
        </form>
      </div>
    </div>
  );
}

// Estilos
const containerGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(12, 1fr)',
  gap: '1.25rem',
  gridColumn: 'span 12',
};

const scorecardColStyle = {
  gridColumn: 'span 5',
  display: 'flex',
  flexDirection: 'column',
  gap: '1.25rem',
  height: '520px',
};

const chatColStyle = {
  gridColumn: 'span 7',
  display: 'flex',
  flexDirection: 'column',
  height: '520px',
  padding: '1.25rem',
};

const titleHeaderStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '0.5rem',
  borderBottom: '1px solid rgba(255,255,255,0.03)',
  paddingBottom: '0.5rem',
};

const sectionTitleStyle = {
  fontSize: '0.8rem',
  fontWeight: '700',
  color: 'var(--text-secondary)',
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  margin: 0,
};

const scorecardGridStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '1rem',
  flex: 1,
};

const recBoxStyle = {
  padding: '1rem',
  backgroundColor: 'rgba(0,0,0,0.2)',
  border: '1px solid var(--border-color)',
  borderRadius: '8px',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  textAlign: 'center',
};

const recLabelStyle = {
  fontSize: '0.65rem',
  fontWeight: '700',
  color: 'var(--text-muted)',
  letterSpacing: '0.05em',
  marginBottom: '0.25rem',
};

const recValStyle = {
  fontSize: '1.5rem',
  fontWeight: '800',
};

const thesisBoxStyle = {
  padding: '1rem',
  backgroundColor: 'rgba(0,0,0,0.15)',
  border: '1px solid rgba(255,255,255,0.01)',
  borderRadius: '8px',
  display: 'flex',
  flexDirection: 'column',
  flex: 1,
};

const thesisParagraphStyle = {
  fontSize: '0.8rem',
  color: 'var(--text-secondary)',
  lineHeight: '1.5',
  marginTop: '0.25rem',
};

const consensusBannerStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '0.5rem',
  paddingTop: '0.75rem',
  borderTop: '1px solid rgba(255,255,255,0.03)',
};

const consensusTitleStyle = {
  fontSize: '0.65rem',
  fontWeight: '700',
  color: 'var(--text-muted)',
  letterSpacing: '0.05em',
};

const indicatorRowStyle = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: '0.5rem',
};

const indicatorItemStyle = {
  flex: '1 1 120px',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  padding: '0.4rem 0.5rem',
  backgroundColor: 'rgba(0,0,0,0.2)',
  borderRadius: '6px',
  border: '1px solid rgba(255, 255, 255, 0.02)',
};

const indicatorNameStyle = {
  fontSize: '0.65rem',
  color: 'var(--text-secondary)',
  fontWeight: '600',
};

const indicatorValueBadgeStyle = {
  fontSize: '0.6rem',
  fontWeight: '700',
  padding: '0.15rem 0.3rem',
  borderRadius: '4px',
};

const chatHistoryStyle = {
  flex: 1,
  overflowY: 'auto',
  display: 'flex',
  flexDirection: 'column',
  gap: '0.75rem',
  padding: '0.5rem 0',
};

const chatBubbleContainerStyle = {
  display: 'flex',
  alignItems: 'flex-start',
  gap: '0.5rem',
  width: '100%',
};

const botAvatarStyle = {
  width: '24px',
  height: '24px',
  borderRadius: '50%',
  backgroundColor: 'var(--color-green)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  marginTop: '0.2rem',
  flexShrink: 0,
};

const chatBubbleStyle = {
  maxWidth: '85%',
  padding: '0.75rem 0.9rem',
  borderRadius: '10px',
  border: '1px solid',
  display: 'flex',
  flexDirection: 'column',
  gap: '0.25rem',
};

const chatBubbleTextStyle = {
  fontSize: '0.8rem',
  color: 'var(--text-primary)',
  lineHeight: '1.4',
  wordBreak: 'break-word',
};

const chatBubbleTimeStyle = {
  fontSize: '0.6rem',
  color: 'var(--text-muted)',
  alignSelf: 'flex-end',
  fontWeight: '500',
};

const typingTextStyle = {
  fontSize: '0.75rem',
  color: 'var(--text-muted)',
  fontStyle: 'italic',
};

const suggestedQuestionsRowStyle = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: '0.4rem',
  padding: '0.5rem 0',
  borderTop: '1px solid rgba(255,255,255,0.02)',
};

const suggestedQuestionButtonStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '0.3rem',
  padding: '0.35rem 0.6rem',
  backgroundColor: 'rgba(255,255,255,0.02)',
  border: '1px solid var(--border-color)',
  borderRadius: '15px',
  color: 'var(--text-secondary)',
  fontFamily: 'var(--font-family)',
  fontSize: '0.7rem',
  fontWeight: '500',
  cursor: 'pointer',
  transition: 'all 0.2s',
  maxWidth: '100%',
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
};

const inputFormStyle = {
  display: 'flex',
  gap: '0.5rem',
  paddingTop: '0.5rem',
};

const chatInputStyle = {
  flex: 1,
  padding: '0.65rem 0.8rem',
  backgroundColor: 'rgba(0,0,0,0.3)',
  border: '1px solid var(--border-color)',
  borderRadius: '8px',
  color: 'var(--text-primary)',
  fontFamily: 'var(--font-family)',
  fontSize: '0.8rem',
  outline: 'none',
  transition: 'border-color 0.2s',
};

const sendBtnStyle = {
  width: '38px',
  height: '38px',
  borderRadius: '8px',
  backgroundColor: 'var(--color-green)',
  color: '#000000',
  border: 'none',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  transition: 'all 0.2s',
  flexShrink: 0,
};
