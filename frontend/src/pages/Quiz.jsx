import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, ArrowRight, Award, AlertTriangle, Sparkles, CheckCircle2, XCircle } from 'lucide-react';

const QUESTIONS = [
  {
    id: 1,
    question: "React'te bir bileşen (component) sadece tek bir JSX elemanı mı döndürmelidir?",
    options: [
      { text: "Evet, birden fazla eleman döndürmek için Fragment (<></>) veya kapsayıcı kullanılmalıdır.", isCorrect: true },
      { text: "Hayır, herhangi bir sınırlama yoktur, istenildiği gibi döndürülebilir.", isCorrect: false }
    ]
  },
  {
    id: 2,
    question: "React state (durum) verisi doğrudan değiştirilebilir mi? (Örn: state = 'yeni')",
    options: [
      { text: "Evet, doğrudan atama yapılabilir.", isCorrect: false },
      { text: "Hayır, sadece useState'in döndürdüğü güncelleme fonksiyonu (set...) ile değiştirilmelidir.", isCorrect: true }
    ]
  },
  {
    id: 3,
    question: "JSX içerisinde Javascript ifadeleri yazmak için hangi parantez kullanılır?",
    options: [
      { text: "Süslü Parantez {}", isCorrect: true },
      { text: "Köşeli Parantez []", isCorrect: false }
    ]
  },
  {
    id: 4,
    question: "Bir React bileşeninin (component) ismi hangi harfle başlamalıdır?",
    options: [
      { text: "Küçük Harf", isCorrect: false },
      { text: "Büyük Harf", isCorrect: true }
    ]
  },
  {
    id: 5,
    question: "useEffect hook'u boş bir bağımlılık dizisi [] ile çağrılırsa kaç kez çalışır?",
    options: [
      { text: "Her render işleminde tekrar çalışır.", isCorrect: false },
      { text: "Sadece bileşen ekrana ilk yüklendiğinde (mount) 1 kez çalışır.", isCorrect: true }
    ]
  },
  {
    id: 6,
    question: "Props (özellikler) salt-okunur (read-only) mudur yoksa değiştirilebilir mi?",
    options: [
      { text: "Salt-okunurdur, bileşen içinde doğrudan değiştirilemez.", isCorrect: true },
      { text: "Değiştirilebilirdir, bileşen içinde istenilen değer atanabilir.", isCorrect: false }
    ]
  },
  {
    id: 7,
    question: "Bir React bileşeninde birden fazla useState kullanılabilir mi?",
    options: [
      { text: "Evet, istenildiği kadar useState tanımlanabilir.", isCorrect: true },
      { text: "Hayır, her bileşen sadece tek bir useState durumuna sahip olabilir.", isCorrect: false }
    ]
  },
  {
    id: 8,
    question: "React'te liste elemanlarını render ederken 'key' prop'u verilmesi zorunlu mudur?",
    options: [
      { text: "Evet, listenin verimli güncellenmesi ve takibi için benzersiz key verilmelidir.", isCorrect: true },
      { text: "Hayır, React key olmadan da listeleri tam performanslı günceller.", isCorrect: false }
    ]
  },
  {
    id: 9,
    question: "Hook'lar (useState, useEffect vb.) if/else bloklarının veya döngülerin içinde tanımlanabilir mi?",
    options: [
      { text: "Evet, şartlı olarak hook tanımlanabilir.", isCorrect: false },
      { text: "Hayır, hook'lar her zaman bileşenin en üst seviyesinde tanımlanmalıdır.", isCorrect: true }
    ]
  },
  {
    id: 10,
    question: "Virtual DOM (Sanal DOM) kullanılması React'i hızlandırır mı?",
    options: [
      { text: "Evet, gerçek DOM'a doğrudan yazmak yerine değişiklikleri optimize ederek yansıtır.", isCorrect: true },
      { text: "Hayır, fazladan bir katman oluşturduğu için performansı yavaşlatır.", isCorrect: false }
    ]
  }
];

export default function Quiz() {
  const { user, completeQuiz } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(1); // 1: Intro, 2: Questions, 3: Result
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOptIdx, setSelectedOptIdx] = useState(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const currentQuestion = QUESTIONS[currentIdx];

  const handleStart = () => {
    setStep(2);
  };

  const handleAnswerSelect = (optionIdx, isCorrect) => {
    if (isAnswered) return;
    
    setSelectedOptIdx(optionIdx);
    setIsAnswered(true);

    if (isCorrect) {
      setScore(prev => prev + 10);
    }

    // 1.5 saniye sonra sonraki soruya geç
    setTimeout(() => {
      if (currentIdx < QUESTIONS.length - 1) {
        setCurrentIdx(prev => prev + 1);
        setSelectedOptIdx(null);
        setIsAnswered(false);
      } else {
        setStep(3);
      }
    }, 1500);
  };

  const handleComplete = async () => {
    if (user?.quizCompleted) {
      navigate('/levels');
      return;
    }
    setSubmitting(true);
    const res = await completeQuiz(score);
    setSubmitting(false);
    if (res.success) {
      navigate('/levels');
    }
  };

  return (
    <div className="auth-page" style={{ padding: '20px' }}>
      {/* 1. ADIM: Tanıtım Ekranı */}
      {step === 1 && (
        <div className="glass-card" style={{ maxWidth: '600px', width: '100%', border: '1px solid rgba(0, 240, 255, 0.3)', padding: '30px' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '20px' }}>
            <ShieldCheck size={48} color="#00f0ff" style={{ filter: 'drop-shadow(0 0 8px #00f0ff)' }} />
          </div>
          <h2 style={{ fontFamily: 'Orbitron', textAlign: 'center', marginBottom: '20px', fontSize: '1.6rem', color: '#00f0ff' }}>
            KOD ODASINDAN KAÇIŞ: SİSTEM PROTOKOLÜ
          </h2>
          {user?.quizCompleted && (
            <div className="alert alert-danger" style={{ background: 'rgba(255, 95, 0, 0.08)', borderColor: 'rgba(255, 95, 0, 0.3)', color: '#ff9d6c', fontSize: '0.85rem', marginBottom: '20px' }}>
              <AlertTriangle size={16} style={{ flexShrink: 0 }} />
              <span>Bu testi daha önce tamamladınız. Tekrar çözebilirsiniz fakat yeni puan kazanamazsınız.</span>
            </div>
          )}
          <p style={{ lineHeight: '1.6', marginBottom: '20px', fontSize: '0.95rem' }}>
            <strong>Acil Durum!</strong> Reaktörün güvenlik kapıları kilitlendi ve sistemde büyük çökmeler yaşanıyor. 
            Odaların kilidini açıp kodları tamir etmeye başlamadan önce, sistem güvenlik protokollerini geçmen gerekiyor.
          </p>
          <div style={{ background: 'rgba(255, 255, 255, 0.02)', border: '1px dashed rgba(189, 0, 255, 0.3)', borderRadius: '8px', padding: '16px', marginBottom: '25px' }}>
            <h4 style={{ fontFamily: 'Orbitron', color: '#bd00ff', marginBottom: '10px', fontSize: '0.9rem' }}>PROTOKOL KURALLARI:</h4>
            <ul style={{ paddingLeft: '20px', fontSize: '0.85rem', color: '#8892b0', lineHeight: '1.6' }}>
              <li>React temel kuralları hakkında <strong>10 soru</strong> sorulacaktır.</li>
              <li>Her sorunun <strong>2 seçeneği</strong> vardır.</li>
              <li>İlk çözümünüzde her doğru cevap anında profilinize <strong>+10 PUAN</strong> kazandırır.</li>
              <li>Sonraki çözümlerinizde puan kazanamazsınız ancak kendinizi test edebilirsiniz.</li>
            </ul>
          </div>
          <button className="btn btn-primary" onClick={handleStart} style={{ width: '100%', height: '50px', fontSize: '1rem' }}>
            PROTOKOLÜ BAŞLAT
            <ArrowRight size={18} />
          </button>
        </div>
      )}

      {/* 2. ADIM: Soru Ekranı */}
      {step === 2 && (
        <div className="glass-card" style={{ maxWidth: '650px', width: '100%', border: '1px solid rgba(189, 0, 255, 0.3)', padding: '30px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', fontFamily: 'Orbitron', fontSize: '0.8rem', color: '#bd00ff' }}>
            <span>PROTOKOL AKTİF: SORU {currentIdx + 1} / 10</span>
            <span style={{ color: '#00f0ff' }}>{user?.quizCompleted ? 'TEKRAR MODU' : `PUAN: ${score} PTS`}</span>
          </div>

          {/* Progress Bar */}
          <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', marginBottom: '25px', overflow: 'hidden' }}>
            <div style={{ width: `${((currentIdx + 1) / 10) * 100}%`, height: '100%', background: 'linear-gradient(90deg, #bd00ff, #00f0ff)', transition: 'width 0.3s' }} />
          </div>

          <h3 style={{ fontSize: '1.15rem', lineHeight: '1.5', marginBottom: '25px', color: '#e2e8f0', minHeight: '60px' }}>
            {currentQuestion.question}
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {currentQuestion.options.map((option, idx) => {
              const isSelected = selectedOptIdx === idx;
              const hasBeenAnswered = isAnswered;
              
              let btnStyle = {
                width: '100%',
                padding: '16px 20px',
                borderRadius: '8px',
                background: 'rgba(15, 21, 36, 0.8)',
                border: '1px solid rgba(255,255,255,0.1)',
                color: '#e2e8f0',
                textAlign: 'left',
                cursor: hasBeenAnswered ? 'not-allowed' : 'pointer',
                fontSize: '0.9rem',
                lineHeight: '1.4',
                transition: 'all 0.2s',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px'
              };

              // Buton efektleri (Cevaplandığında renkler değişir)
              if (hasBeenAnswered) {
                if (option.isCorrect) {
                  // Doğru seçeneği yeşille göster
                  btnStyle.border = '2px solid #39ff14';
                  btnStyle.background = 'rgba(57, 255, 20, 0.05)';
                  btnStyle.boxShadow = '0 0 10px rgba(57, 255, 20, 0.2)';
                } else if (isSelected && !option.isCorrect) {
                  // Kullanıcı yanlış olanı seçtiyse kırmızı yap
                  btnStyle.border = '2px solid #ff5f00';
                  btnStyle.background = 'rgba(255, 95, 0, 0.05)';
                  btnStyle.boxShadow = '0 0 10px rgba(255, 95, 0, 0.2)';
                }
              } else {
                // Hover
                btnStyle['&:hover'] = {
                  borderColor: '#bd00ff',
                  background: 'rgba(189, 0, 255, 0.05)'
                };
              }

              return (
                <button
                  key={idx}
                  style={btnStyle}
                  onClick={() => handleAnswerSelect(idx, option.isCorrect)}
                  disabled={hasBeenAnswered}
                >
                  <span>{option.text}</span>
                  {hasBeenAnswered && option.isCorrect && (
                    <CheckCircle2 size={20} color="#39ff14" style={{ flexShrink: 0 }} />
                  )}
                  {hasBeenAnswered && isSelected && !option.isCorrect && (
                    <XCircle size={20} color="#ff5f00" style={{ flexShrink: 0 }} />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. ADIM: Sonuç Ekranı */}
      {step === 3 && (
        <div className="glass-card" style={{ maxWidth: '550px', width: '100%', border: '1px solid rgba(57, 255, 20, 0.3)', padding: '30px', textAlign: 'center', animation: 'pulse-cyan 2s infinite' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '20px' }}>
            <Award size={48} color="#39ff14" style={{ filter: 'drop-shadow(0 0 8px #39ff14)' }} />
          </div>
          <h2 style={{ fontFamily: 'Orbitron', marginBottom: '15px', color: '#39ff14', fontSize: '1.5rem' }}>
            PROTOKOL TAMAMLANDI!
          </h2>
          <p style={{ color: '#8892b0', lineHeight: '1.6', marginBottom: '25px', fontSize: '0.95rem' }}>
            React Güvenlik Protokolünü başarıyla tamamladınız.
          </p>

          {user?.quizCompleted ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', background: 'rgba(0, 0, 0, 0.3)', borderRadius: '10px', padding: '20px', marginBottom: '30px', border: '1px solid rgba(136, 146, 176, 0.2)' }}>
              <span style={{ color: '#8892b0', fontSize: '0.8rem', fontFamily: 'Orbitron', letterSpacing: '1px' }}>BU ÇÖZÜMDEN KAZANILAN</span>
              <span style={{ color: '#8892b0', fontSize: '2.5rem', fontFamily: 'Orbitron', fontWeight: 900, marginTop: '5px' }}>
                +0 PTS
              </span>
              <span style={{ color: '#ff9d6c', fontSize: '0.75rem', marginTop: '10px', fontFamily: 'Orbitron' }}>
                (DAHA ÖNCE ÇÖZÜLDÜ - SKOR: {score / 10}/10 DOĞRU)
              </span>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', background: 'rgba(0, 0, 0, 0.3)', borderRadius: '10px', padding: '20px', marginBottom: '30px', border: '1px solid rgba(57, 255, 20, 0.1)' }}>
              <span style={{ color: '#8892b0', fontSize: '0.8rem', fontFamily: 'Orbitron', letterSpacing: '1px' }}>KAZANILAN SKOR</span>
              <span style={{ color: '#39ff14', fontSize: '2.5rem', fontFamily: 'Orbitron', fontWeight: 900, textShadow: '0 0 10px rgba(57, 255, 20, 0.4)', marginTop: '5px' }}>
                +{score} PTS
              </span>
              <span style={{ color: '#00f0ff', fontSize: '0.75rem', marginTop: '10px' }}>
                ({score / 10} / 10 Doğru Cevap)
              </span>
            </div>
          )}

          <button className="btn btn-success" onClick={handleComplete} style={{ width: '100%', height: '50px', fontSize: '1rem' }} disabled={submitting}>
            <Sparkles size={18} />
            {user?.quizCompleted ? 'SEVİYELERE GERİ DÖN' : 'ODALARI KURTARMAYA BAŞLA'}
          </button>
        </div>
      )}
    </div>
  );
}
