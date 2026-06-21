import React, { useState, useEffect, useRef, Component } from 'react';
import * as Babel from '@babel/standalone';
import { Eye, ShieldAlert, Cpu } from 'lucide-react';

// Safeguard function to check if any useEffect call is missing a dependency array
function hasUseEffectWithoutDeps(rawCode) {
  // Strip comments and empty string content to avoid parsing false positives
  let code = rawCode
    .replace(/\/\/[^\n]*/g, '') // single-line comments
    .replace(/\/\*[\s\S]*?\*\//g, '') // multi-line comments
    .replace(/"[^"\\]*(?:\\.[^"\\]*)*"/g, '""') // double-quoted strings
    .replace(/'[^'\\]*(?:\\.[^'\\]*)*'/g, "''") // single-quoted strings
    .replace(/`[^`\\]*(?:\\.[`\\]*)*`/g, "``"); // template literals

  let idx = 0;
  while (true) {
    idx = code.indexOf('useEffect', idx);
    if (idx === -1) break;
    
    // Check boundaries to avoid matching sub-words (e.g. customuseEffect)
    const prevChar = idx > 0 ? code[idx - 1] : '';
    const nextChar = code[idx + 9] || '';
    if (/[a-zA-Z0-9_$]/.test(prevChar) || /[a-zA-Z0-9_$]/.test(nextChar)) {
      idx += 9;
      continue;
    }
    
    // Find the opening parenthesis of useEffect(...)
    let searchIdx = idx + 9;
    while (searchIdx < code.length && code[searchIdx] !== '(') {
      searchIdx++;
    }
    if (searchIdx >= code.length) break;
    
    // Scan for matching closing parenthesis
    let parenCount = 1;
    let braceCount = 0;
    let bracketCount = 0;
    let commaFound = false;
    
    let i = searchIdx + 1;
    for (; i < code.length; i++) {
      const char = code[i];
      
      if (char === '(') parenCount++;
      else if (char === ')') {
        parenCount--;
        if (parenCount === 0) {
          break;
        }
      }
      else if (char === '{') braceCount++;
      else if (char === '}') braceCount--;
      else if (char === '[') bracketCount++;
      else if (char === ']') bracketCount--;
      else if (char === ',' && parenCount === 1 && braceCount === 0 && bracketCount === 0) {
        commaFound = true;
      }
    }
    
    if (!commaFound) {
      return true; // Found a useEffect without a dependency array
    }
    
    idx = i;
  }
  return false;
}

// Error Boundary to catch render failures
class PreviewErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    this.props.onError(error.message || 'Render Hatası');
  }

  componentDidUpdate(prevProps) {
    if (prevProps.codeKey !== this.props.codeKey) {
      this.setState({ hasError: false, error: null });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="preview-error-panel">
          <ShieldAlert size={32} color="#ff5f00" />
          <h4>Çalışma Zamanı (Runtime) Hatası</h4>
          <p>{this.state.error?.toString() || 'Bileşen render edilirken bir hata oluştu.'}</p>
          <span className="error-tip">İpucu: Konsol çıktısını inceleyin ve state/hook bağlantılarınızı kontrol edin.</span>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function LivePreview({ code, onSuccess, onError, setContainer, runKey, cctv, isGlitching }) {
  const [transpiled, setTranspiled] = useState(null);
  const [componentName, setComponentName] = useState(null);
  const [compileError, setCompileError] = useState(null);
  const containerRef = useRef(null);
  const [CompiledComponent, setCompiledComponent] = useState(null);

  useEffect(() => {
    if (runKey === 0) return;
    if (!code) return;

    try {
      setCompileError(null);
      // Imports temizliği
      let cleanedCode = code.replace(/import\s+[\s\S]*?from\s+['"].*?['"];?/g, '');

      // Infinite loop safeguard
      if (hasUseEffectWithoutDeps(cleanedCode)) {
        throw new Error("Sonsuz Döngü Koruması: useEffect hook'u bağımlılık dizisi olmadan çağrıldı! Tarayıcının kilitlenmesini önlemek için derleme durduruldu. Lütfen useEffect'e bir bağımlılık dizisi (örn: []) ekleyin.");
      }

      // Export default ismini bul
      const exportMatch = cleanedCode.match(/export\s+default\s+(?:function\s+)?(\w+)/);
      if (!exportMatch) {
        throw new Error("Lütfen 'export default' ile ana bileşeninizi dışa aktarın. Örn: export default function ReactorControl() { ... }");
      }
      const name = exportMatch[1];
      setComponentName(name);

      // Export default ifadesini kaldır
      cleanedCode = cleanedCode.replace(/export\s+default\s+/, '');

      // Babel ile derle (JSX -> JS)
      const transformed = Babel.transform(cleanedCode, {
        presets: ['react'],
      }).code;

      setTranspiled(transformed);
    } catch (err) {
      setCompileError(err.message);
      onError(`Derleme Hatası: ${err.message}`);
    }
  }, [runKey]);

  useEffect(() => {
    if (!transpiled || !componentName) return;

    try {
      // Dinamik bileşen fonksiyonu oluştur
      const createComponent = new Function('React', 'useState', 'useEffect', 'useRef', `
        ${transpiled}
        return ${componentName};
      `);

      // React kütüphanesini ve hookları enjekte et
      const EvalComponent = createComponent(React, useState, useEffect, useRef);
      setCompiledComponent(() => EvalComponent);
    } catch (err) {
      setCompileError(err.message);
      onError(`Çalıştırma Hatası: ${err.message}`);
    }
  }, [transpiled, componentName]);

  // Render edilmiş container elementini üst bileşene (PlayBoard) ilet
  useEffect(() => {
    if (!CompiledComponent) return;
    // RAF ile bekliyoruz: React'in DOM'u tam render etmesini garantileyelim
    const raf = requestAnimationFrame(() => {
      if (containerRef.current) {
        setContainer({ domNode: containerRef.current, runKey });
      }
    });
    return () => cancelAnimationFrame(raf);
  }, [CompiledComponent, runKey]);

  return (
    <div className={`preview-container ${cctv && isGlitching ? 'camera-glitch-active' : ''}`}>
      <div className="preview-header">
        <Cpu size={16} color="#bd00ff" />
        <span>CANLI ÖNİZLEME (PREVIEW)</span>
      </div>

      <div className="preview-body" style={{ position: 'relative' }}>
        {cctv && (
          <div className="cctv-overlay">
            <div className="cctv-header">
              <span className="cctv-cam">CAM 02 - REAKTÖR ODASI B</span>
              <span className="cctv-rec">
                <span className="rec-dot"></span>
                <span>REC</span>
              </span>
            </div>
            <div className="cctv-footer">
              <span>HD 1080p - 29.97 FPS</span>
            </div>
          </div>
        )}
        {cctv && (
          <div className={`cctv-static ${isGlitching ? 'glitched' : ''}`}></div>
        )}
        
        {compileError ? (
          <div className="preview-error-panel">
            <ShieldAlert size={32} color="#ff5f00" />
            <h4>Sözdizimi / Derleme Hatası</h4>
            <pre>{compileError}</pre>
          </div>
        ) : CompiledComponent ? (
          <PreviewErrorBoundary onError={onError} codeKey={runKey}>
            <div ref={containerRef} className="preview-sandbox">
              <CompiledComponent key={runKey} />
            </div>
          </PreviewErrorBoundary>
        ) : (
          <div className="preview-placeholder">
            <Eye size={36} color="#8892b0" />
            <p>Kodu derlemek için "Çalıştır" butonuna tıklayın.</p>
          </div>
        )}
      </div>
    </div>
  );
}
