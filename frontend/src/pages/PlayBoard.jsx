import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';
import CodeEditor from '../components/CodeEditor';
import LivePreview from '../components/LivePreview';
import Terminal from '../components/Terminal';
import { Sparkles, HelpCircle, ShieldAlert, CheckSquare, Clock, Award } from 'lucide-react';
import soundService from '../services/soundService';

export default function PlayBoard() {
  const { levelNumber } = useParams();
  const navigate = useNavigate();
  const { user, updateUserScore, purchaseHintApi } = useAuth();

  const [level, setLevel] = useState(null);
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Timer & Analytics
  const [timeSpent, setTimeSpent] = useState(0);
  
  // Sandbox execution & validation
  const [runKey, setRunKey] = useState(0); // Bumping triggers compiler re-run
  const [logs, setLogs] = useState([]);
  const [tests, setTests] = useState([]);
  const [isSuccess, setIsSuccess] = useState(false);
  const [containerInfo, setContainerInfo] = useState({ domNode: null, runKey: 0 }); // Reference to preview DOM node and compilation runKey
  const [showHint, setShowHint] = useState(false);
  const [hasNextLevel, setHasNextLevel] = useState(false);
  const [isGlitching, setIsGlitching] = useState(false);
  const [showVictoryModal, setShowVictoryModal] = useState(false);

  const codeRef = useRef(code);
  codeRef.current = code;
  const levelRef = useRef(level);
  levelRef.current = level;
  const levelNumberRef = useRef(levelNumber);
  levelNumberRef.current = levelNumber;

  // Timer reference
  const timerRef = useRef(null);

  // Load level details
  useEffect(() => {
    const fetchLevel = async () => {
      setLoading(true);
      setError('');
      setIsSuccess(false);
      setLogs([]);
      setTests([]);
      setTimeSpent(0);
      setShowHint(false);

      try {
        const res = await API.get(`/levels/${levelNumber}`);
        setLevel(res.data);
        setCode(res.data.initialCode);
        
        // Initialize tests status
        const initialTests = res.data.validationTests.map(t => ({
          description: t.description,
          testCode: t.testCode,
          passed: false
        }));
        setTests(initialTests);

        // Check if next level exists
        try {
          const nextNum = parseInt(levelNumber) + 1;
          const nextCheck = await API.get(`/levels/${nextNum}`);
          setHasNextLevel(!!nextCheck.data);
        } catch {
          setHasNextLevel(false);
        }
      } catch (err) {
        console.error('Seviye yüklenirken hata oluştu:', err);
        setError('Oda verileri yüklenemedi. Yetkiniz olmayabilir veya seviye mevcut değildir.');
      } finally {
        setLoading(false);
      }
    };

    fetchLevel();
  }, [levelNumber]);

  // Start timer on mount/level change
  useEffect(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    
    if (!loading && level) {
      timerRef.current = setInterval(() => {
        setTimeSpent(prev => prev + 1);
      }, 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [loading, levelNumber]);

  // Room 1 Alarm and Warning Timer
  useEffect(() => {
    if (!loading && levelNumber === '1') {
      if (timeSpent === 45) {
        soundService.playWarning(1);
      } else if (timeSpent === 70) {
        soundService.playWarning(2);
      } else if (timeSpent >= 120 && timeSpent % 5 === 0) {
        soundService.playWarning(3);
      }
    }
  }, [timeSpent, loading, levelNumber]);

  // Room 2 CCTV camera distortion trigger
  useEffect(() => {
    if (!loading && levelNumber === '2') {
      const interval = setInterval(() => {
        if (Math.random() < 0.45) {
          setIsGlitching(true);
          soundService.playCameraStatic();
          setTimeout(() => {
            setIsGlitching(false);
          }, 300 + Math.random() * 400);
        }
      }, 3000);

      return () => clearInterval(interval);
    }
  }, [loading, levelNumber]);

  // Format time (MM:SS)
  const formatTime = (secs) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const handleCodeChange = (newCode) => {
    setCode(newCode);
  };

  const handleReset = () => {
    soundService.playClick();
    if (window.confirm('Kodunuzu başlangıç durumuna sıfırlamak istediğinize emin misiniz?')) {
      setCode(level.initialCode);
      setLogs(['Sistem sıfırlandı. Orijinal kod yüklendi.']);
      setIsSuccess(false);
      const initialTests = level.validationTests.map(t => ({
        description: t.description,
        testCode: t.testCode,
        passed: false
      }));
      setTests(initialTests);
    }
  };

  // Compile Error Callback from LivePreview
  const handlePreviewError = (errorMessage) => {
    setLogs(prev => [...prev, `[HATA] ${errorMessage}`]);
    soundService.playError();
  };

  // Code runner and validator
  const handleRun = () => {
    soundService.playClick();
    setLogs(['Kod derleniyor...', 'Sanal makine başlatılıyor...']);
    setRunKey(prev => prev + 1);
  };

  // Execute test codes on the rendered container
  const validateSolution = async () => {
    const currentContainer = containerInfo.domNode;
    const currentLevel = levelRef.current;
    const currentCode = codeRef.current;
    const currentLevelNumber = levelNumberRef.current;

    console.log("validateSolution: currentContainer =", !!currentContainer, "currentLevel =", !!currentLevel);

    if (!currentContainer || !currentLevel) {
      setLogs(prev => [...prev, '[HATA] Önizleme container bulunamadı. Kodu düzeltip tekrar deneyin.']);
      soundService.playError();
      return;
    }

    const testResults = [];
    let allPassed = true;
    const newLogs = [
      'Kod derleniyor...',
      'Sanal makine başlatılıyor...',
      'Test senaryoları çalıştırılıyor...'
    ];

    for (const test of currentLevel.validationTests) {
      let passed = false;
      try {
        // Create an async evaluation context injecting the DOM container and code text
        const runTest = new Function('container', 'code', `
          return (async () => {
            ${test.testCode}
          })();
        `);
        passed = await runTest(currentContainer, currentCode);
      } catch (err) {
        console.error('Test execution error:', err);
        passed = false;
      }

      testResults.push({
        description: test.description,
        testCode: test.testCode,
        passed: !!passed
      });

      if (!passed) {
        allPassed = false;
        newLogs.push(`❌ BAŞARISIZ: ${test.description}`);
      } else {
        newLogs.push(`✅ BAŞARILI: ${test.description}`);
      }
    }

    setTests(testResults);
    
    if (allPassed) {
      newLogs.push('🎉 TEBRİKLER! Tüm testlerden başarıyla geçildi.');
      setIsSuccess(true);
      if (currentLevelNumber === '3') {
        soundService.playVictory();
        setTimeout(() => {
          setShowVictoryModal(true);
        }, 1200);
      } else {
        soundService.playSuccess();
      }
      if (timerRef.current) clearInterval(timerRef.current);
      
      // Submit completion to backend
      submitLevelCompletion();
    } else {
      newLogs.push('⚠️ Bazı test adımları başarısız oldu. Kodu incelemeye devam edin.');
      setIsSuccess(false);
      soundService.playError();
    }

    console.log("validateSolution finished setting logs:", newLogs);
    setLogs(newLogs);
  };

  // Automatically validate when the container is updated after a run
  useEffect(() => {
    console.log("Validation useEffect: runKey =", runKey, "containerInfo.runKey =", containerInfo.runKey);
    if (runKey > 0 && containerInfo.runKey === runKey) {
      validateSolution();
    }
  }, [containerInfo, runKey]);

  const submitLevelCompletion = async () => {
    try {
      const res = await API.post(`/levels/${levelNumber}/submit`, { timeSpent });
      // Update score in local state
      updateUserScore(res.data.newScore, res.data.completedLevels);

      // Eğer süre bonusu kazanıldıysa terminale bildir
      if (res.data.addedPoints > 0 && res.data.addedPoints < 50) {
        // Sadece hız bonusu (10 puan) ise bildir - normal tamamlama değil
        const isSpeedBonus = res.data.message?.includes('Süre Bonusu') || res.data.message?.includes('Tebrikler! Kendi');
        if (isSpeedBonus) {
          setLogs(prev => [...prev, `⚡ REKOR KIRILDI! Kendi sürenizi geçtiniz → +${res.data.addedPoints} PUAN BONUSU kazanıldı!`]);
        }
      }
    } catch (err) {
      console.error('Level completion submit failed:', err);
    }
  };

  const handleNextLevel = () => {
    soundService.playLevelUp();
    const nextNum = parseInt(levelNumber) + 1;
    navigate(`/play/${nextNum}`);
  };

  // Early returns
  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '80vh', fontFamily: 'Orbitron', color: '#00f0ff' }}>
        DOSYALAR DEŞİFRE EDİLİYOR...
      </div>
    );
  }

  const handlePurchaseHint = async () => {
    soundService.playClick();
    if (window.confirm('Bu ipucunu açmak için 30 puan harcamak istediğinize emin misiniz?')) {
      const res = await purchaseHintApi(level._id, 0);
      if (res.success) {
        soundService.playSuccess();
        setShowHint(true);
      } else {
        soundService.playError();
        alert(res.message);
      }
    }
  };

  const isHintPurchased = level && user && user.purchasedHints && user.purchasedHints.some(
    ph => ph.levelId && level._id && ph.levelId.toString() === level._id.toString() && ph.hintIndex === 0
  );

  const renderAlarmBanner = () => {
    if (levelNumber !== '1') return null;
    if (timeSpent >= 120) {
      return (
        <div className="alarm-banner critical">
          ☢️ ÇEKİRDEK ERİMESİ BAŞLIYOR! ACİL MÜDAHALE GEREKLİ!
        </div>
      );
    } else if (timeSpent >= 70) {
      return (
        <div className="alarm-banner">
          🚨 TEHLİKE: Çekirdek Sıcaklığı Kritik Seviyede! Acele Edin!
        </div>
      );
    } else if (timeSpent >= 45) {
      return (
        <div className="alarm-banner">
          ⚠️ UYARI: Reaktör Isınıyor! Süre İlerliyor...
        </div>
      );
    }
    return null;
  };

  if (error) {
    return (
      <div className="auth-page">
        <div className="glass-card auth-card" style={{ border: '1px solid #ff5f00' }}>
          <ShieldAlert size={36} color="#ff5f00" style={{ margin: '0 auto 15px auto', display: 'block' }} />
          <h2 style={{ color: '#ff5f00' }}>ERİŞİM ENGELLENDİ</h2>
          <p style={{ marginBottom: '20px' }}>{error}</p>
          <button className="btn btn-primary" onClick={() => navigate('/levels')} style={{ width: '100%' }}>
            Seviyelere Dön
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="playboard-page">
      {/* Sol Panel: Seviye Açıklaması */}
      <div className={`level-info-panel ${levelNumber === '1' && timeSpent >= 120 ? 'screen-shake' : ''}`}>
        {renderAlarmBanner()}
        
        <button 
          className="btn btn-secondary" 
          onClick={() => { soundService.playClick(); navigate('/levels'); }} 
          style={{ marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '6px', width: 'fit-content', fontSize: '0.75rem', padding: '6px 10px', alignSelf: 'flex-start' }}
        >
          ← Odadan Çık (Seviyelere Dön)
        </button>

        <div className="level-meta">
          <span className={`difficulty-badge ${level.difficulty}`}>
            {level.difficulty.toUpperCase()}
          </span>
          <span className="points-badge">{level.points} PTS</span>
        </div>

        <h1>{level.title}</h1>

        <div 
          className="description-content"
          dangerouslySetInnerHTML={{ 
            // Simple markdown renderer fallback
            __html: level.description
              .replace(/### (.*)/g, '<h3>$1</h3>')
              .replace(/#### (.*)/g, '<h4>$1</h4>')
              .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
              .replace(/`(.*?)`/g, '<code>$1</code>')
              .replace(/\n/g, '<br />')
          }}
        />

        <div className="hints-section">
          {isHintPurchased ? (
            <>
              <button className="btn btn-secondary" style={{ width: '100%', padding: '6px 12px', fontSize: '0.75rem', marginBottom: '8px' }} onClick={() => { soundService.playClick(); setShowHint(!showHint); }}>
                <HelpCircle size={14} />
                {showHint ? 'İpucunu Kapat' : 'İpucunu Göster'}
              </button>
              {showHint && (
                <p style={{ animation: 'glitch 0.2s ease', color: '#00f0ff', fontSize: '0.8rem', background: 'rgba(0, 240, 255, 0.05)', padding: '8px', borderRadius: '4px', border: '1px solid rgba(0, 240, 255, 0.15)', whiteSpace: 'pre-wrap' }}>
                  {level.hints && level.hints[0] ? level.hints[0] : 'Bu bölüm için ek ipucu bulunmuyor.'}
                </p>
              )}
            </>
          ) : (
            <div className="hint-purchase-overlay">
              <div className="hint-cost-text">💡 İpucu Kilidini Aç (30 Puan)</div>
              <button 
                className="btn-purchase-hint" 
                onClick={handlePurchaseHint}
                disabled={user && user.score < 30}
              >
                {user && user.score >= 30 ? 'Puan Kullan ve Aç' : 'Yetersiz Puan'}
              </button>
              <div style={{ fontSize: '0.65rem', color: '#888', marginTop: '6px' }}>Mevcut Puanınız: {user ? user.score : 0}</div>
            </div>
          )}
        </div>
        
        {/* Timer UI */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#ff007f', fontFamily: 'Orbitron', fontSize: '0.85rem', marginTop: '16px', borderTop: '1px solid rgba(255, 0, 127, 0.2)', paddingTop: '12px' }}>
          <Clock size={14} />
          <span>GEÇEN SÜRE: {formatTime(timeSpent)}</span>
        </div>
      </div>

      {/* Orta Panel: Editör */}
      <div className="editor-wrapper">
        <CodeEditor
          code={code}
          onChange={handleCodeChange}
          onRun={handleRun}
          onReset={handleReset}
          filename={`${level.category}Repair.jsx`}
        />
      </div>

      {/* Sağ Panel: Önizleme */}
      <div className="preview-wrapper">
        <LivePreview
          code={code}
          onSuccess={() => {}}
          onError={handlePreviewError}
          setContainer={setContainerInfo}
          runKey={runKey}
          cctv={levelNumber === '2'}
          isGlitching={isGlitching}
        />
      </div>

      {/* Alt Panel: Terminal */}
      <div className="terminal-wrapper">
        <Terminal
          logs={logs}
          tests={tests}
          isSuccess={isSuccess}
          hasNextLevel={hasNextLevel}
          onNextLevel={handleNextLevel}
          levelNumber={levelNumber}
        />
      </div>

      {showVictoryModal && (
        <div className="victory-modal-overlay">
          <div className="victory-modal-card">
            <div className="victory-icon-wrapper">
              <Award size={40} />
            </div>
            <h2>TEBRİKLER!</h2>
            <p>
              Tüm odaları başarıyla tamir ettiniz, reaktörü kararlı hale getirdiniz ve tesisi 
              erime tehlikesinden kurtardınız! React prensiplerini başarıyla uygulayarak bu 
              simülasyonu tamamladınız.
            </p>
            <button 
              className="btn-victory-action" 
              onClick={() => {
                soundService.playClick();
                navigate('/notes');
              }}
            >
              Ders Notlarını İncele
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
