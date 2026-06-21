import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';
import { Lock, BookOpen, CheckCircle, ChevronRight, HelpCircle, Code, ShieldAlert, Award } from 'lucide-react';
import soundService from '../services/soundService';

export default function Notes() {
  const [levels, setLevels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState(1);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchLevels = async () => {
      try {
        const res = await API.get('/levels');
        setLevels(res.data);
      } catch (err) {
        console.error('Notlar yüklenirken hata oluştu:', err);
        setError('Ders notları yüklenemedi. Lütfen bağlantınızı kontrol edin.');
      } finally {
        setLoading(false);
      }
    };

    fetchLevels();
  }, []);

  const handleTabClick = (levelNumber) => {
    soundService.playClick();
    setActiveTab(levelNumber);
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '80vh', fontFamily: 'Orbitron', color: '#00f0ff' }}>
        DERS NOTLARI DEŞİFRE EDİLİYOR...
      </div>
    );
  }

  const getNotesContent = (levelNum) => {
    switch (levelNum) {
      case 1:
        return (
          <div className="notes-content">
            <div className="notes-header-badge">
              <Code size={18} />
              <span>KATEGORİ: useState Hook & State Yönetimi</span>
            </div>
            
            <h3>React'te State Nedir?</h3>
            <p>
              React bileşenlerinde zamanla değişen, kullanıcı etkileşimleriyle güncellenen ve bileşenin 
              yeniden ekrana çizilmesini (render) tetikleyen verilere <strong>State (Durum)</strong> denir. 
              Fonksiyonel bileşenlerde state tanımlamak için <code>useState</code> hook'u kullanılır.
            </p>

            <div className="alert alert-info" style={{ background: 'rgba(0, 240, 255, 0.05)', border: '1px solid rgba(0, 240, 255, 0.2)', padding: '15px', borderRadius: '6px', margin: '20px 0' }}>
              <strong>💡 Altın Kural:</strong> React'te state asla doğrudan değiştirilemez (mutate edilemez). 
              Örneğin <code>state = newValue</code> veya <code>counter = counter + 1</code> şeklinde yapılan güncellemeler 
              React tarafından algılanmaz ve sayfa yeniden çizilmez. Değeri güncellemek için her zaman 
              <code>useState</code>'in bize sunduğu güncelleme fonksiyonu kullanılmalıdır.
            </div>

            <h4>Bileşen Tasarımı ve Hatalı Değişim Analizi:</h4>
            <div className="code-comparison" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', margin: '15px 0' }}>
              <div style={{ background: 'rgba(255, 95, 0, 0.05)', border: '1px solid rgba(255, 95, 0, 0.3)', padding: '12px', borderRadius: '6px' }}>
                <span style={{ color: '#ff5f00', fontWeight: 'bold', fontSize: '0.8rem', display: 'block', marginBottom: '8px' }}>❌ HATALI YAKLAŞIM</span>
                <pre style={{ fontSize: '0.75rem', color: '#e0a0a0', margin: 0, fontFamily: 'Fira Code, monospace' }}>{`const [temperature, setTemperature] = useState(25); 

const handleIncrease = () => {
  // Direct mutation - React render tetiklemez!
  temperature = temperature + 5; 
};`}</pre>
              </div>
              <div style={{ background: 'rgba(76, 217, 100, 0.05)', border: '1px solid rgba(76, 217, 100, 0.3)', padding: '12px', borderRadius: '6px' }}>
                <span style={{ color: '#4cd964', fontWeight: 'bold', fontSize: '0.8rem', display: 'block', marginBottom: '8px' }}>✅ DOĞRU YAKLAŞIM</span>
                <pre style={{ fontSize: '0.75rem', color: '#a0e0a0', margin: 0, fontFamily: 'Fira Code, monospace' }}>{`const [temperature, setTemperature] = useState(25); 

const handleIncrease = () => {
  // Güncelleme fonksiyonu kullanımı
  setTemperature(temperature + 5); 
};`}</pre>
              </div>
            </div>

            <h4>Neden Doğru Yaklaşım?</h4>
            <ul>
              <li><strong>Tetiklenen Render:</strong> Güncelleme fonksiyonu çağrıldığında React, state değerinin değiştiğini bilir ve ilgili bileşeni sanal DOM'da (Virtual DOM) yeniden hesaplayıp gerçek DOM'u günceller.</li>
              <li><strong>İmmutability (Değişmezlik):</strong> React'in performans optimizasyonları referans karşılaştırmalarına dayanır. State'i doğrudan değiştirmek bu mekanizmayı bozar.</li>
            </ul>
          </div>
        );
      case 2:
        return (
          <div className="notes-content">
            <div className="notes-header-badge">
              <Code size={18} />
              <span>KATEGORİ: useEffect Hook & Yan Etkiler</span>
            </div>
            
            <h3>useEffect Nedir? Neden Kullanılır?</h3>
            <p>
              React bileşenlerinde veri çekme (API calls), abonelik oluşturma, manuel DOM manipülasyonu 
              veya tarayıcı başlığını güncelleme gibi işlemlere <strong>Yan Etki (Side Effect)</strong> denir. 
              Bu işlemleri güvenli bir şekilde çalıştırmak için <code>useEffect</code> hook'u kullanılır.
            </p>

            <div className="alert alert-warning" style={{ background: 'rgba(255, 95, 0, 0.05)', border: '1px solid rgba(255, 95, 0, 0.2)', padding: '15px', borderRadius: '6px', margin: '20px 0' }}>
              <strong>⚠️ Sonsuz Döngü Tehlikesi:</strong> Eğer <code>useEffect</code> içerisinde bir state güncelliyorsanız 
              (örneğin veri çekildikten sonra <code>setLogs</code> çağrısı) ve bağımlılık dizisini (dependency array) tanımlamadıysanız, 
              her state değişiminde bileşen re-render olacak, re-render sonrasında useEffect tekrar çalışacak ve bu süreç 
              tarayıcıyı kilitleyene kadar sonsuz bir döngüde devam edecektir.
            </div>

            <h4>Bağımlılık Dizisinin (Dependency Array) Gücü:</h4>
            <div style={{ background: '#0f1422', padding: '15px', borderRadius: '6px', border: '1px solid #222', marginBottom: '15px' }}>
              <ul style={{ listStyleType: 'none', paddingLeft: 0, margin: 0 }}>
                <li style={{ marginBottom: '12px' }}>
                  <strong style={{ color: '#00f0ff' }}>1. Dizi Tanımlanmadığında:</strong> <code>{"useEffect(() => { ... })"}</code>
                  <br /><span style={{ color: '#8892b0', fontSize: '0.8rem' }}>Her render işleminden sonra tekrar çalışır. Tehlikelidir.</span>
                </li>
                <li style={{ marginBottom: '12px' }}>
                  <strong style={{ color: '#00f0ff' }}>2. Boş Dizi `[]` Verildiğinde:</strong> <code>{"useEffect(() => { ... }, [])"}</code>
                  <br /><span style={{ color: '#8892b0', fontSize: '0.8rem' }}>Yalnızca bileşen ekrana ilk yüklendiğinde (mount) 1 kez çalışır. API log çekimleri için idealdir.</span>
                </li>
                <li>
                  <strong style={{ color: '#00f0ff' }}>3. Değişkenli Dizi Verildiğinde:</strong> <code>{"useEffect(() => { ... }, [userId])"}</code>
                  <br /><span style={{ color: '#8892b0', fontSize: '0.8rem' }}>Bileşen yüklendiğinde ve dizi içindeki değişken (userId) her değiştiğinde tekrar tetiklenir.</span>
                </li>
              </ul>
            </div>

            <h4>Güvenlik Kamerası Loglama Yapısı (Cevap):</h4>
            <pre style={{ background: '#080b11', border: '1px solid #1c2638', padding: '12px', borderRadius: '6px', fontSize: '0.8rem', color: '#8892b0', fontFamily: 'Fira Code, monospace' }}>{`useEffect(() => {
  const fetchLogs = () => {
    const dummyLogs = [
      "14:30 - Koridor A: Hareket algılandı",
      "14:32 - Giriş Kapısı: Giriş izni verildi",
      "14:35 - Çekirdek Odası: Erişim onaylandı"
    ];
    setLogs(dummyLogs);
    setStatus("Bağlantı Güvenli");
  };

  fetchLogs();
}, []); // ✅ Boş dizi: Sonsuz döngüyü engeller, sadece 1 kez çalışır!`}</pre>
          </div>
        );
      case 3:
        return (
          <div className="notes-content">
            <div className="notes-header-badge">
              <Code size={18} />
              <span>KATEGORİ: useRef & useEffect Cleanup İşlemleri</span>
            </div>
            
            <h3>useRef ve useEffect Temizleme Mekanizmaları</h3>
            <p>
              İleri seviye React geliştirmelerinde, render'lar arasında bilgi saklama ve arka planda açık 
              kalan kaynakları temizleme (cleanup) gibi durumların doğru yönetilmesi gerekir.
            </p>

            <h4>1. useRef: Render Tetiklemeyen Bellek</h4>
            <p>
              <code>useRef</code>, güncellendiğinde bileşeni yeniden render etmeyen ancak bileşen yaşadığı 
              sürece değerini koruyan bir referans nesnesi döner (<code>ref.current</code>).
            </p>
            <ul>
              <li><strong>Local Değişkenler:</strong> Her render sırasında sıfırlanır (örn: <code>let count = 0</code>).</li>
              <li><strong>useState:</strong> Değer değiştiğinde bileşeni zorla yeniden render eder.</li>
              <li><strong>useRef:</strong> Değeri korur ancak arayüzü (DOM) etkilemediği için re-render tetiklemez.</li>
            </ul>

            <h4>2. useEffect Cleanup (Temizleme) Fonksiyonu Neden Önemlidir?</h4>
            <p>
              Bileşen kaldırıldığında (unmount) veya bağımlılıklar değişip useEffect yeniden çalışırken, 
              önceden başlatılmış olan zamanlayıcılar (<code>setInterval</code>, <code>setTimeout</code>) ve olay 
              dinleyiciler (event listeners) hala arka planda çalışmaya devam eder. Bu durum 
              <strong>Bellek Sızıntılarına (Memory Leak)</strong> ve beklenmedik hatalara yol açar.
            </p>
            <p>
              Bunu engellemek için, <code>useEffect</code> içindeki fonksiyonun sonunda bir <strong>temizleme fonksiyonu (cleanup function)</strong> return edilmelidir.
            </p>

            <h4>Reaktör Kilidi Çözüm Kodu Analizi:</h4>
            <pre style={{ background: '#080b11', border: '1px solid #1c2638', padding: '12px', borderRadius: '6px', fontSize: '0.8rem', color: '#8892b0', fontFamily: 'Fira Code, monospace' }}>{`const successCountRef = useRef(0); // Render'larda sıfırlanmaz

useEffect(() => {
  if (stabilized) return; // Çekirdek kurtulduysa ısı artışını kes

  const interval = setInterval(() => {
    setTemperature(prev => prev + 4);
  }, 1000);

  // TEMİZLEME (CLEANUP) FONKSİYONU:
  // Bileşen kapandığında zamanlayıcıyı yok ederek arka planda ısı artışını önler.
  return () => clearInterval(interval); 
}, [stabilized]);`}</pre>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="notes-page">
      <div className="header-section">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', marginBottom: '10px' }}>
          <BookOpen size={32} color="#00f0ff" />
          <h1>REACT DERS NOTLARI</h1>
        </div>
        <p>Kurtardığın odalardan deşifre edilen teknik ders notları. Tamamladığın her oda, kilitli olan bir dersi açar.</p>
      </div>

      {error ? (
        <div className="alert alert-danger" style={{ maxWidth: '600px', margin: '0 auto' }}>
          <span>{error}</span>
        </div>
      ) : (
        <div className="notes-container">
          {/* Sol Panel: Oda Navigasyonu */}
          <div className="notes-sidebar">
            {levels.map((level) => {
              const isCompleted = level.isCompleted;
              const isActive = activeTab === level.levelNumber;

              return (
                <button
                  key={level._id}
                  className={`notes-tab-btn ${isActive ? 'active' : ''} ${!isCompleted ? 'locked' : ''}`}
                  onClick={() => isCompleted && handleTabClick(level.levelNumber)}
                  disabled={!isCompleted}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    {isCompleted ? (
                      <CheckCircle size={16} color="#4cd964" />
                    ) : (
                      <Lock size={16} color="#555e75" />
                    )}
                    <span className="tab-title">ODA #{level.levelNumber} - {level.title}</span>
                  </div>
                  <ChevronRight size={14} className="arrow" />
                </button>
              );
            })}
          </div>

          {/* Sağ Panel: Not Detayı */}
          <div className="notes-display glass-card">
            {levels.map((level) => {
              if (level.levelNumber !== activeTab) return null;

              if (!level.isCompleted) {
                return (
                  <div key={level._id} className="note-card-wrapper" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', minHeight: '300px', color: '#555e75', textAlign: 'center' }}>
                    <Lock size={48} style={{ marginBottom: '15px', color: '#555e75' }} />
                    <h3 style={{ fontFamily: 'Orbitron', color: '#555e75', margin: '0 0 10px 0' }}>BU BÖLÜMÜN DERS NOTU KİLİTLİ</h3>
                    <p style={{ fontSize: '0.9rem', color: '#8892b0', maxWidth: '400px', margin: '0 auto' }}>
                      Oda #{level.levelNumber} ders notlarını okuyabilmek için önce bu odayı başarıyla tamamlamalısınız.
                    </p>
                  </div>
                );
              }

              return (
                <div key={level._id} className="note-card-wrapper" style={{ animation: 'glitch 0.2s ease' }}>
                  <div className="notes-tab-header">
                    <h2>ODA #{level.levelNumber} NOTU: {level.title.toUpperCase()}</h2>
                    <span className="badge-unlocked">
                      <Award size={14} />
                      KİLİT AÇILDI
                    </span>
                  </div>
                  {getNotesContent(level.levelNumber)}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
