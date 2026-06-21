import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';
import { Lock, CheckCircle2, Play, Gamepad } from 'lucide-react';

export default function Levels() {
  const [levels, setLevels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchLevels = async () => {
      try {
        const res = await API.get('/levels');
        setLevels(res.data);
      } catch (err) {
        console.error('Seviyeler yüklenirken hata oluştu:', err);
        setError('Seviyeler yüklenemedi. Sunucu bağlantısını kontrol edin.');
      } finally {
        setLoading(false);
      }
    };

    fetchLevels();
  }, []);

  const handlePlay = (levelNumber, isLocked) => {
    if (isLocked) return;
    navigate(`/play/${levelNumber}`);
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '80vh', fontFamily: 'Orbitron', color: '#00f0ff' }}>
        SEVİYELER TARANIYOR...
      </div>
    );
  }

  return (
    <div className="levels-page">
      <div className="header-section">
        <h1>KOD ODALARINI TAMİR ET</h1>
        <p>Her odada bozulan bir React bileşenini tamir etmeli ve reaktörü kararlı duruma getirmelisin.</p>
      </div>

      {error ? (
        <div className="alert alert-danger" style={{ maxWidth: '600px', margin: '0 auto' }}>
          <span>{error}</span>
        </div>
      ) : (
        <div className="levels-grid">
          {levels.map((level, index) => {
            // Bir seviyenin kilidinin açık olması için ya ilk seviye olmalı ya da bir önceki seviye tamamlanmış olmalı
            const isCompleted = level.isCompleted;
            const isUnlocked = index === 0 || levels[index - 1].isCompleted;
            const isLocked = !isUnlocked;

            return (
              <div
                key={level._id}
                className={`level-card ${isCompleted ? 'completed' : isUnlocked ? 'unlocked' : 'locked'}`}
                onClick={() => handlePlay(level.levelNumber, isLocked)}
                style={{ cursor: isLocked ? 'not-allowed' : 'pointer' }}
              >
                <div className="level-header">
                  <span className="level-number">ODA #{level.levelNumber}</span>
                  <span className="level-cat">{level.category}</span>
                </div>

                <div className="level-title">{level.title}</div>

                <div className="level-footer">
                  <span className="points">{level.points} PUAN</span>

                  {isCompleted ? (
                    <span className="completed-tag">
                      <CheckCircle2 size={16} />
                      TAMAMLANDI
                    </span>
                  ) : isLocked ? (
                    <Lock size={16} color="#555e75" />
                  ) : (
                    <span style={{ color: '#00f0ff', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', fontFamily: 'Orbitron', fontWeight: 700 }}>
                      <Play size={12} fill="#00f0ff" />
                      OYNA
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
