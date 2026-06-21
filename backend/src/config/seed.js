import dns from 'dns';
dns.setServers(['8.8.8.8', '8.8.4.4']);

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Level from '../models/level.model.js';
import connectDB from './db.js';

dotenv.config();

const levels = [
  {
    levelNumber: 1,
    title: "Reaktörün Sıcaklık Kontrolü",
    category: "useState",
    difficulty: "easy",
    points: 100,
    description: `### ⚠️ REAKTÖR A-1 ALARMI!
React Kod Odasından Kaçış macerasına hoş geldin! İlk görevinde nükleer reaktörün sıcaklık panelini tamir etmelisin. 

Paneldeki butonlar sıcaklığı artırmıyor veya azaltmıyor çünkü **state güncellenirken const bir değişken doğrudan değiştirilmeye çalışılmış** ve useState hook'unun sunduğu güncelleme fonksiyonu kullanılmamış.

#### Görev:
1. \`temperature = temperature + 5;\` yerine \`setTemperature\` fonksiyonunu kullanarak state'i güncelleyin.
2. Sıcaklığı azaltma işlemini de benzer şekilde düzeltin.
3. Değişiklikleri kaydedip (Save/Run) testleri geçerek bir sonraki seviyeye geçmeye hak kazanın.`,
    initialCode: `import React, { useState } from 'react';

export default function ReactorControl() {
  const [temperature, setTemperature] = useState(25); 

  const handleIncrease = () => {
    // HATA: State doğrudan değiştirilmeye çalışılmış!
    temperature = temperature + 5; 
  };

  const handleDecrease = () => {
    // HATA: State doğrudan değiştirilmeye çalışılmış!
    temperature = temperature - 5;
  };

  return (
    <div className="reactor-panel">
      <h2 className="panel-title">Reaktör A-1 Çekirdek Sıcaklığı</h2>
      <div className="temp-display">
        <span className="temp-value">{temperature}°C</span>
        <span className="temp-status">
          {temperature > 50 ? '⚠️ TEHLİKELİ SICAKLIK!' : '✅ Kararlı Durum'}
        </span>
      </div>
      
      <div className="controls">
        <button className="btn btn-increase" onClick={handleIncrease}>
          Sıcaklığı Artır (+5)
        </button>
        <button className="btn btn-decrease" onClick={handleDecrease}>
          Sıcaklığı Azalt (-5)
        </button>
      </div>
    </div>
  );
}`,
    solutionCode: `import React, { useState } from 'react';

export default function ReactorControl() {
  const [temperature, setTemperature] = useState(25); 

  const handleIncrease = () => {
    setTemperature(temperature + 5); 
  };

  const handleDecrease = () => {
    setTemperature(temperature - 5);
  };

  return (
    <div className="reactor-panel">
      <h2 className="panel-title">Reaktör A-1 Çekirdek Sıcaklığı</h2>
      <div className="temp-display">
        <span className="temp-value">{temperature}°C</span>
        <span className="temp-status">
          {temperature > 50 ? '⚠️ TEHLİKELİ SICAKLIK!' : '✅ Kararlı Durum'}
        </span>
      </div>
      
      <div className="controls">
        <button className="btn btn-increase" onClick={handleIncrease}>
          Sıcaklığı Artır (+5)
        </button>
        <button className="btn btn-decrease" onClick={handleDecrease}>
          Sıcaklığı Azalt (-5)
        </button>
      </div>
    </div>
  );
}`,
    validationTests: [
      {
        description: "Sıcaklığı Artır butonu tıklandığında sıcaklık artmalıdır.",
        testCode: `
          const valEl = container.querySelector('.temp-value');
          if (!valEl) return false;
          const valBefore = parseInt(valEl.textContent);
          const btn = container.querySelector('.btn-increase');
          if (!btn) return false;
          btn.click();
          await new Promise(resolve => setTimeout(resolve, 50));
          const valAfter = parseInt(valEl.textContent);
          return valAfter === valBefore + 5;
        `
      },
      {
        description: "Sıcaklığı Azalt butonu tıklandığında sıcaklık azalmalıdır.",
        testCode: `
          const valEl = container.querySelector('.temp-value');
          if (!valEl) return false;
          const valBefore = parseInt(valEl.textContent);
          const btn = container.querySelector('.btn-decrease');
          if (!btn) return false;
          btn.click();
          await new Promise(resolve => setTimeout(resolve, 50));
          const valAfter = parseInt(valEl.textContent);
          return valAfter === valBefore - 5;
        `
      },
      {
        description: "Sıcaklık 50°C'nin üzerine çıktığında uyarı mesajı 'TEHLİKELİ SICAKLIK!' olmalıdır.",
        testCode: `
          const btn = container.querySelector('.btn-increase');
          if (!btn) return false;
          for (let i = 0; i < 7; i++) {
            btn.click();
            await new Promise(resolve => setTimeout(resolve, 20));
          }
          await new Promise(resolve => setTimeout(resolve, 50));
          const status = container.querySelector('.temp-status');
          return status && status.textContent.includes('TEHLİKELİ SICAKLIK!');
        `
      }
    ],
    hints: [
      "🔍 Dikkat: 30. satıra bak — 'const [temperature, setTemperature] = useState(25)' yazıyor. Burada React sana iki şey veriyor: mevcut değeri okuyan 'temperature' ve onu güncelleyen 'setTemperature'. Şu an hangi fonksiyonu kullanıyorsun, hangisini kullanmıyorsun?",
      "💡 JavaScript'te 'const' ile tanımlanmış bir değişkene doğrudan '=' ile atama yapamazsın — bu zaten bir hata verir. Ama React'te izin verse bile sorun şu: butona tıkladığında ekran neden güncellenmiyor? Çünkü React'e 'bir şey değişti, yeniden çiz!' demiyorsun. Bunu söylemenin tek yolu setter fonksiyonunu çağırmak."
    ]
  },
  {
    levelNumber: 2,
    title: "Güvenlik Kamerası Ağ Hatası",
    category: "useEffect",
    difficulty: "medium",
    points: 150,
    description: `### 📹 GÜVENLİK SİSTEMİ ÇÖKTÜ!
Güvenlik kameralarından gelen log verilerini çeken React bileşeni sistemi kilitliyor ve sonsuz döngüye giriyor.

Bunun sebebi \`useEffect\` hook'unun içinde \`setLogs\` ile state güncellenirken, **herhangi bir bağımlılık dizisi (dependency array) tanımlanmamış olmasıdır**. Bu yüzden her render işleminden sonra \`useEffect\` tekrar çalışmakta ve sonsuz döngü oluşmaktadır.

#### Görev:
1. \`useEffect\` hook'una sadece bileşen ekrana ilk yüklendiğinde çalışacak şekilde boş bir bağımlılık dizisi \`[]\` ekleyin.
2. Canlı önizleme alanında logların düzgün listelendiğinden emin olun.`,
    initialCode: `import React, { useState, useEffect } from 'react';

export default function SecurityFeed() {
  const [logs, setLogs] = useState([]);
  const [status, setStatus] = useState("Bağlanıyor...");

  useEffect(() => {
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
  }); // <- HATA: Buraya bağımlılık dizisi eklenmeli!

  return (
    <div className="camera-feed">
      <h2 className="feed-title">Güvenlik Kamerası Logları</h2>
      <div className="status-indicator">{status}</div>
      <ul className="log-list">
        {logs.map((log, index) => (
          <li key={index} className="log-item">{log}</li>
        ))}
      </ul>
    </div>
  );
}`,
    solutionCode: `import React, { useState, useEffect } from 'react';

export default function SecurityFeed() {
  const [logs, setLogs] = useState([]);
  const [status, setStatus] = useState("Bağlanıyor...");

  useEffect(() => {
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
  }, []); // Boş bağımlılık dizisi eklendi

  return (
    <div className="camera-feed">
      <h2 className="feed-title">Güvenlik Kamerası Logları</h2>
      <div className="status-indicator">{status}</div>
      <ul className="log-list">
        {logs.map((log, index) => (
          <li key={index} className="log-item">{log}</li>
        ))}
      </ul>
    </div>
  );
}`,
    validationTests: [
      {
        description: "Log kayıtları ekrana basılmalı ve bağlantı güvenli olmalıdır.",
        testCode: `
          const items = container.querySelectorAll('.log-item');
          const status = container.querySelector('.status-indicator');
          return items.length === 3 && status && status.textContent.includes('Bağlantı Güvenli');
        `
      }
    ],
    hints: [
      "🔍 178. satıra bak: 'fetchLogs();' çağrısından sonra kapanan '}' var, ondan sonra hemen ')' ile useEffect kapanıyor. İki parantez arasında bir şey eksik. Peki useEffect bu iki parantez arasına ne alabilir ki 'ne zaman çalışacağını' anlasın?",
      "💡 Döngünün mantığı şöyle: fetchLogs → setLogs çağrısı → React ekranı yeniden çizer → useEffect tekrar tetiklenir → fetchLogs → sonsuz döngü. Bunu kırmak için useEffect'e 'bak, izlemem gereken hiçbir değişken yok, sadece bir kez çalış' dedirtmen lazım. Bu talimatı useEffect'e nasıl iletirsin?"
    ]
  },
  {
    levelNumber: 3,
    title: "Çekirdek Eritme Kilidi (BÖLÜM SONU)",
    category: "useRef & useEffect",
    difficulty: "hard",
    points: 300,
    description: `### 🚨 REAKTÖR ERİME TEHLİKESİ!
Bu son ve en zor odadır! Reaktörün ana kontrol ünitesi çöktü. Çekirdek sıcaklığı sürekli artıyor ve eğer 100°C'ye ulaşırsa erime gerçekleşecek!

Sistemde üç kritik hata bulunmaktadır:
1. **Sonsuz/Kaçak Zamanlayıcı Hatası:** Sıcaklığı artıran \`setInterval\` zamanlayıcısı bileşen kaldırıldığında temizlenmiyor. \`useEffect\` içinde bir cleanup (temizleme) fonksiyonu tanımlamalı ve zamanlayıcıyı sonlandırmalısınız (\`clearInterval(interval)\`).
2. **Sıfırlanan Sayaç Hatası:** Reaktörü kararlı hale getirmek için **3 başarılı stabilizasyon dalgası** gönderilmelidir. Ancak, başarılı stabilizasyon sayısını tutan değişken (\`successCount\`) her render sırasında sıfırlanan normal bir local değişken olarak tanımlanmış. Bu değeri, render'lar arasında koruyabilmek için bir **useRef** (\`successCountRef\`) nesnesiyle değiştirmelisiniz.
3. **Sürekli Artış Hatası:** Reaktör stabilize olduğunda (\`stabilized === true\`) dahi zamanlayıcı çalışmaya devam ediyor ve sıcaklığı artırıyor. \`useEffect\` içerisinde, eğer reaktör stabilize olduysa (\`stabilized\` true ise) çalışmayı durdurmalısınız ve bağımlılık dizisine \`[stabilized]\` parametresini eklemelisiniz.

#### Görev:
1. \`successCount\` yerine \`const successCountRef = useRef(0);\` tanımlayın. Değeri artırırken ve okurken \`.current\` özelliğini kullanın (\`successCountRef.current\`).
2. \`useEffect\` fonksiyonunun en başında eğer \`stabilized\` değeri true ise fonksiyondan çıkış yapın (\`if (stabilized) return;\`) ve bağımlılık dizisine \`[stabilized]\` ekleyin.
3. \`useEffect\` fonksiyonunun içinde \`return () => clearInterval(interval);\` ekleyerek zamanlayıcı temizleme işlemini yapın.
4. Testleri geçerek reaktörü tamamen kurtarın ve oyunu kazanın!`,
    initialCode: `import React, { useState, useEffect, useRef } from 'react';

export default function CoreStabilizer() {
  const [temperature, setTemperature] = useState(60);
  const [stabilized, setStabilized] = useState(false);
  
  // HATA 1: Render'da sıfırlanan normal değişken kullanılmış!
  let successCount = 0;

  useEffect(() => {
    const interval = setInterval(() => {
      setTemperature(prev => {
        if (prev >= 100) return 100;
        return prev + 4; // Isı sürekli artıyor
      });
    }, 1000);

    // HATA 2: useEffect temizleme (cleanup) fonksiyonu eksik!
  }, []); // HATA 3: stabilized bağımlılığı eksik, reaktör kurtulsa bile ısı artmaya devam ediyor!

  const handleStabilize = () => {
    // Sıcaklığı düşür ve başarı sayısını artır
    setTemperature(prev => Math.max(20, prev - 15));
    
    successCount = successCount + 1;
    
    if (successCount >= 3) {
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
          <span className="value attempts-val" style={{ fontSize: '1.2rem', fontFamily: 'Orbitron', fontWeight: 'bold', color: '#00f0ff' }}>{successCount}/3 Başarılı</span>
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
}`,
    solutionCode: `import React, { useState, useEffect, useRef } from 'react';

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
}`,
    validationTests: [
      {
        description: "Stabilizasyon butonu tıklandığında sıcaklık düşmelidir.",
        testCode: `
          const banner = container.querySelector('.stabilized-banner');
          if (banner) return true;
          const btn = container.querySelector('.btn-stabilize');
          if (!btn) return false;
          btn.disabled = false;
          const valEl = container.querySelector('.temp-val');
          if (!valEl) return false;
          const tempBefore = parseInt(valEl.textContent);
          btn.click();
          await new Promise(resolve => setTimeout(resolve, 50));
          const tempAfter = parseInt(valEl.textContent);
          return tempAfter < tempBefore;
        `
      },
      {
        description: "3 kez başarılı şekilde tıklandıktan sonra reaktör kararlı hale gelmelidir.",
        testCode: `
          const bannerBefore = container.querySelector('.stabilized-banner');
          if (bannerBefore) return true;

          let btn = container.querySelector('.btn-stabilize');
          if (!btn) return false;
          btn.disabled = false;
          btn.click();
          await new Promise(resolve => setTimeout(resolve, 50));

          const bannerMid = container.querySelector('.stabilized-banner');
          if (!bannerMid) {
            btn = container.querySelector('.btn-stabilize');
            if (btn) {
              btn.disabled = false;
              btn.click();
            }
            await new Promise(resolve => setTimeout(resolve, 50));
          }

          const banner = container.querySelector('.stabilized-banner');
          return banner && banner.textContent.includes('REAKTÖR STABİL HALE GELDİ');
        `
      },
      {
        description: "useRef nesnesi, useEffect temizleme fonksiyonu ve stabilize durum kontrolü tanımlanmış olmalıdır.",
        testCode: `
          return code.includes('useRef') && code.includes('clearInterval') && code.includes('stabilized');
        `
      },
      {
        description: "Reaktör stabilize olduktan sonra sıcaklık artışı tamamen durmalıdır.",
        testCode: `
          const valEl = container.querySelector('.temp-val');
          if (!valEl) return false;
          const tempBefore = parseInt(valEl.textContent);
          await new Promise(r => setTimeout(r, 1200));
          const tempLater = parseInt(valEl.textContent);
          return tempLater === tempBefore;
        `
      }
    ],
    hints: [
      "🔍 1. sorun için 5. satıra bak: 'let successCount = 0;' bileşen fonksiyonunun içinde tanımlı. React bu bileşeni her render ettiğinde bu satır yeniden çalışıyor ve sayaç sıfırlanıyor. Butona tıklayıp 1 yapıyorsun → render oluyor → tekrar 0. Hiç 3'e ulaşamıyor. Render'lar arasında değerini koruyan ama DOM güncellemesi tetiklemeyen bir React mekanizması aklına geliyor mu?",
      "🔍 2. sorun için 267. satırdaki useEffect'e bak: setInterval çalışıyor ama bu useEffect'ten hiç return yapılmıyor. React, useEffect'ten return edilen fonksiyonu bileşen kapandığında veya effect yeniden çalıştığında otomatik çağırır — buna 'cleanup' denir. setInterval'ı iptal etmek için setInterval'ın kardeş fonksiyonu ne?",
      "🔍 3. sorun için bağımlılık dizisine bak: useEffect şu an '[]' ile tanımlı, yani stabilized değişse bile yeniden çalışmıyor. Bağımlılık dizisine stabilized'ı ekle ve useEffect'in ilk satırına bir erken çıkış koşulu yaz — böylece reaktör kurtulduğunda zamanlayıcı hiç başlamaz."
    ]
  }
];

const seedDB = async () => {
  try {
    await connectDB();
    await Level.deleteMany({});
    console.log('Eski seviyeler silindi.');
    await Level.insertMany(levels);
    console.log('Yeni seviyeler eklendi.');
    mongoose.connection.close();
    console.log('Veritabanı bağlantısı sonlandırıldı.');
  } catch (error) {
    console.error('Veritabanı tohumlama hatası:', error);
    process.exit(1);
  }
};

seedDB();
