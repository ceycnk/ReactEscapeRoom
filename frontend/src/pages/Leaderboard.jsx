import React, { useState, useEffect } from 'react';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Trophy, Clock, Target, Calendar } from 'lucide-react';

export default function Leaderboard() {
  const [rankings, setRankings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { user } = useAuth();

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const res = await API.get('/leaderboard');
        setRankings(res.data);
      } catch (err) {
        console.error('Liderlik tablosu yüklenirken hata oluştu:', err);
        setError('Puan tablosu yüklenemedi.');
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboard();
  }, []);

  const formatTime = (secs) => {
    if (!secs) return '0 sn';
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    if (m === 0) return `${s} sn`;
    return `${m} dk ${s} sn`;
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '80vh', fontFamily: 'Orbitron', color: '#bd00ff' }}>
        LİDERLİK TABLOSU YÜKLENİYOR...
      </div>
    );
  }

  return (
    <div className="leaderboard-page">
      <h1>LİDERLİK TABLOSU</h1>

      {error ? (
        <div className="alert alert-danger">
          <span>{error}</span>
        </div>
      ) : (
        <div className="leaderboard-table-container">
          {rankings.length > 0 ? (
            <table className="leaderboard-table">
              <thead>
                <tr>
                  <th>SIRA</th>
                  <th>OYUNCU</th>
                  <th>PUAN</th>
                  <th>TAMAMLANAN ODA</th>
                  <th>TOPLAM SÜRE</th>
                </tr>
              </thead>
              <tbody>
                {rankings.map((rank) => {
                  const isSelf = user && rank.userId === user._id;
                  
                  return (
                    <tr key={rank.rank} className={isSelf ? 'current-user-row' : ''}>
                      <td className={`rank-cell rank-${rank.rank}`}>
                        {rank.rank === 1 ? '🥇' : rank.rank === 2 ? '🥈' : rank.rank === 3 ? '🥉' : `#${rank.rank}`}
                      </td>
                      <td className="username-cell">
                        {rank.username} {isSelf && <span style={{ color: '#00f0ff', fontSize: '0.75rem', marginLeft: '6px' }}>(SEN)</span>}
                      </td>
                      <td className="score-cell">{rank.score} PTS</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <Target size={14} color="#bd00ff" />
                          <span>{rank.completedLevelsCount}</span>
                        </div>
                      </td>
                      <td className="time-cell">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <Clock size={14} color="#8892b0" />
                          <span>{formatTime(rank.totalTimeSpent)}</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <div className="no-data">Henüz kayıtlı oyun verisi bulunmuyor. İlk oynayan sen ol!</div>
          )}
        </div>
      )}
    </div>
  );
}
