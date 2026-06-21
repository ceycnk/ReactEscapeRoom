import React, { useRef, useEffect } from 'react';
import { FileCode, Play, RotateCcw } from 'lucide-react';

export default function CodeEditor({ code, onChange, onRun, onReset, filename = 'Component.jsx' }) {
  const textareaRef = useRef(null);

  const handleKeyDown = (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const { selectionStart, selectionEnd } = e.target;
      const newValue = code.substring(0, selectionStart) + '  ' + code.substring(selectionEnd);
      onChange(newValue);

      // İmleç konumunu tab sonrası ayarlama
      setTimeout(() => {
        if (textareaRef.current) {
          textareaRef.current.selectionStart = textareaRef.current.selectionEnd = selectionStart + 2;
        }
      }, 0);
    }
  };

  // Satır numaralarını hesaplama
  const lineCount = code.split('\n').length;
  const lineNumbers = Array.from({ length: lineCount }, (_, i) => i + 1);

  return (
    <div className="code-editor-container">
      <div className="editor-header">
        <div className="editor-title">
          <FileCode size={16} color="#00f0ff" />
          <span>{filename}</span>
        </div>
        <div className="editor-actions">
          <button className="editor-btn reset-btn" onClick={onReset} title="Kodu Sıfırla">
            <RotateCcw size={14} />
            Sıfırla
          </button>
          <button className="editor-btn run-btn" onClick={onRun} title="Kodu Çalıştır (Ctrl+Enter)">
            <Play size={14} />
            Çalıştır
          </button>
        </div>
      </div>
      
      <div className="editor-body">
        <div className="line-numbers">
          {lineNumbers.map((num) => (
            <div key={num} className="line-num">
              {num}
            </div>
          ))}
        </div>
        <textarea
          ref={textareaRef}
          className="code-textarea"
          value={code}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          spellCheck="false"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
        />
      </div>
    </div>
  );
}
