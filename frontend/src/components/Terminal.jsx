import React from 'react';
import { Terminal as TermIcon, CheckCircle2, XCircle, ChevronRight } from 'lucide-react';

export default function Terminal({ logs, tests, isSuccess, onNextLevel, hasNextLevel, levelNumber }) {
  return (
    <div className="terminal-container">
      <div className="terminal-header">
        <TermIcon size={16} color="#39ff14" />
        <span>SİSTEM TERMİNALİ / DOĞRULAMA</span>
      </div>

      <div className="terminal-body">
        {/* Konsol Çıktıları */}
        <div className="console-section">
          <div className="console-title">KONSOL GÜNLÜĞÜ:</div>
          <div className="console-logs">
            {logs && logs.length > 0 ? (
              logs.map((log, index) => {
                const isError = log.includes('Hata') || log.includes('Runtime') || log.includes('Derleme') || log.includes('[HATA]');
                const isBonus = log.includes('REKOR') || log.includes('BONUS');
                return (
                  <div key={index} className={`console-line ${isError ? 'err' : isBonus ? 'bonus' : 'info'}`}>
                    <ChevronRight size={12} />
                    <span>{log}</span>
                  </div>
                );
              })
            ) : (
              <div className="console-line empty">
                <ChevronRight size={12} />
                <span>Sistem hazır. Kodunuzu yazıp 'Çalıştır' butonuna basın...</span>
              </div>
            )}
          </div>
        </div>

        {/* Seviye Doğrulama Testleri */}
        <div className="tests-section">
          <div className="console-title">DOĞRULAMA TESTLERİ:</div>
          <div className="tests-list">
            {tests && tests.length > 0 ? (
              tests.map((test, index) => (
                <div key={index} className={`test-item ${test.passed ? 'passed' : 'failed'}`}>
                  {test.passed ? (
                    <CheckCircle2 size={16} color="#39ff14" />
                  ) : (
                    <XCircle size={16} color="#ff5f00" />
                  )}
                  <span className="test-desc">{test.description}</span>
                </div>
              ))
            ) : (
              <div className="console-line empty">
                <span>Herhangi bir test tanımlanmadı.</span>
              </div>
            )}
          </div>
        </div>

        {/* Başarı Durumu ve İlerleme Butonu */}
        {isSuccess && (
          <div className="success-overlay-panel">
            <div className="success-message">
              🎉 GÖREV BAŞARIYLA TAMAMLANDI! Odanın şifresini kırdınız!
            </div>
            
            <div className="learned-box" style={{ background: 'rgba(0, 240, 255, 0.05)', border: '1px solid rgba(0, 240, 255, 0.15)', padding: '12px', borderRadius: '6px', margin: '10px 0', textAlign: 'left', fontSize: '0.8rem', lineHeight: '1.4' }}>
              <strong style={{ color: '#00f0ff', display: 'block', marginBottom: '6px', fontFamily: 'Orbitron' }}>💡 BU ODADA NE ÖĞRENDİK?</strong>
              {levelNumber === '1' && (
                <span style={{ color: '#8892b0' }}>
                  <strong>React State & useState:</strong> Bileşen içindeki dinamik ve değişen verileri yönetmek için state yapısını kullandık. State'i doğrudan değiştirmek (örneğin <code>temperature = temperature + 5</code>) React tarafından algılanmaz ve arayüzü yeniden çizmez. Bu yüzden her zaman <code>setTemperature</code> gibi setter fonksiyonlarını çağırarak React'in yeniden render tetiklemesini sağlamalıyız.
                </span>
              )}
              {levelNumber === '2' && (
                <span style={{ color: '#8892b0' }}>
                  <strong>useEffect & Bağımlılık Dizisi (Dependency Array):</strong> Kamera log verilerini hazırlayan <code>fetchLogs</code> fonksiyonunun yan etkisini (side effect) <code>useEffect</code> ile yönettik. <code>useEffect</code>'e boş bir bağımlılık dizisi (<code>[]</code>) eklemezsek, <code>setLogs</code> / <code>setStatus</code> çağrıları render tetikler → render useEffect'i yeniden çalıştırır → <strong>sonsuz döngü</strong> oluşarak tarayıcı kilitlenir. Boş dizi ekleyince <code>fetchLogs</code> sadece bileşen ilk yüklendiğinde <strong>1 kez</strong> çalışır ve döngü kırılır.
                </span>
              )}
              {levelNumber === '3' && (
                <span style={{ color: '#8892b0' }}>
                  <strong>useRef & useEffect Cleanup (Temizleme):</strong> Sayfa her render edildiğinde sıfırlanmayan bir sayaç için <code>useRef</code> kullandık (<code>successCountRef.current</code>). Ayrıca, arka planda çalışan sıcaklık artırıcı zamanlayıcıyı (<code>setInterval</code>), bileşen kaldırıldığında veya reaktör kurtulduğunda bellek sızıntısına yol açmaması için <code>useEffect</code>'in temizleme fonksiyonunda (<code>clearInterval</code>) temizledik.
                </span>
              )}
            </div>

            {hasNextLevel ? (
              <>
                <button className="btn btn-success" onClick={onNextLevel} style={{ width: '100%', marginTop: '10px' }}>
                  Sonraki Seviyeye Geç
                </button>
                <div className="notes-reminder-msg" style={{ marginTop: '8px', fontSize: '0.75rem', color: '#ff9d6c', textAlign: 'center', fontFamily: 'Orbitron' }}>
                  💡 Not: Bu bölüm sonu açılan yeni ders notunuza "Ders Notları" sayfasından bakmayı unutmayın!
                </div>
              </>
            ) : (
              <div className="all-completed-msg" style={{ marginTop: '10px', color: '#4cd964', fontWeight: 'bold', fontFamily: 'Orbitron' }}>
                🏆 Tebrikler! Tüm seviyeleri tamamlayıp React Kod Odasından başarıyla kaçtınız!
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
