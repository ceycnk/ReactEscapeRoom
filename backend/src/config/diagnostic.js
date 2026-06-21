const code = `import React, { useState, useEffect, useRef } from 'react';

export default function CoreStabilizer() {
  const [temperature, setTemperature] = useState(60);
  const [stabilized, setStabilized] = useState(false);
  
  const successCountRef = useRef(0);

  useEffect(() => {
    if (stabilized) return; // Stabilize olduysa sıcaklık artışını durdur

    const interval = setInterval(() => {
      setTemperature(prev => {
        if (prev >= 100) return 100;
        return prev + 4; 
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [stabilized]);

  const handleStabilize = () => {
    setTemperature(prev => Math.max(20, prev - 15));
    
    successCountRef.current = successCountRef.current + 1;
    
    if (successCountRef.current >= 3) {
      setStabilized(true);
    }
  };

  return (
    <div className="reactor-core-panel" style={{ padding: '20px', background: '#0a0d16', border: '1px solid #ff3b30', borderRadius: '8px' }}>
      <h3 className="panel-title" style={{ fontFamily: 'Orbitron', color: '#ff3b30', textAlign: 'center', marginBottom: '15px' }}>ÇEKİRDEK KİLİT SİSTEMİ</h3>
      
      <div className="status-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '15px' }}>
        <div className="status-box" style={{ background: '#111520', padding: '10px', borderRadius: '4px', border: '1px solid #222' }}>
          <span className="label" style={{ color: '#888', display: 'block', fontSize: '0.8rem' }}>Sıcaklık:</span>
          <span className="value temp-val" style={{ color: temperature > 80 ? '#ff3b30' : '#4cd964', fontSize: '1.2rem', fontFamily: 'Orbitron', fontWeight: 'bold' }}>
            {temperature}°C
          </span>
        </div>
        <div className="status-box" style={{ background: '#111520', padding: '10px', borderRadius: '4px', border: '1px solid #222' }}>
          <span className="label" style={{ color: '#888', display: 'block', fontSize: '0.8rem' }}>Stabilizasyon:</span>
          <span className="value attempts-val" style={{ fontSize: '1.2rem', fontFamily: 'Orbitron', fontWeight: 'bold', color: '#00f0ff' }}>{successCountRef.current}/3 Başarılı</span>
        </div>
      </div>

      <div className="progress-bar-container" style={{ width: '100%', height: '20px', background: '#111520', borderRadius: '4px', margin: '15px 0', overflow: 'hidden', border: '1px solid #333' }}>
        <div 
          className="progress-bar" 
          style={{ 
            width: \`\${temperature}%\`,
            height: '100%',
            transition: 'width 0.3s ease',
            backgroundColor: temperature > 80 ? '#ff3b30' : '#00f0ff'
          }}
        />
      </div>

      <div className="controls">
        {stabilized ? (
          <div className="stabilized-banner" style={{ background: '#4cd964', color: '#000', padding: '10px', textAlign: 'center', fontWeight: 'bold', borderRadius: '4px' }}>🚨 REAKTÖR STABİL HALE GELDİ!</div>
        ) : (
          <button className="btn btn-stabilize" onClick={handleStabilize} disabled={temperature >= 100} style={{ width: '100%', padding: '10px', background: '#ff3b30', color: '#fff', border: 'none', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer' }}>
            {temperature >= 100 ? 'ERİME GERÇEKLEŞTİ!' : 'Stabilizasyon Şok Dalgası Gönder'}
          </button>
        )}
      </div>
    </div>
  );
}
`;

const cleanedCode = code.replace(/import\s+[\s\S]*?from\s+['"].*?['"];?/g, '');
const exportMatch = cleanedCode.match(/export\s+default\s+(?:function\s+)?(\w+)/);
console.log('exportMatch:', exportMatch);
