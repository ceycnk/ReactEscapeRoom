import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, Trophy, Gamepad2, User, Sparkles, FileCheck, BookOpen } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <Link to="/" className="logo">
        <Sparkles size={24} color="#00f0ff" />
        REACT ESCAPE
      </Link>

      <div className="nav-links">
        {user ? (
          <>
            <Link to="/quiz" className={isActive('/quiz') ? 'active' : ''}>
              <FileCheck size={16} style={{ marginRight: '6px', verticalAlign: 'middle' }} />
              Protokol (Quiz)
            </Link>
            <Link to="/levels" className={isActive('/levels') ? 'active' : ''}>
              <Gamepad2 size={16} style={{ marginRight: '6px', verticalAlign: 'middle' }} />
              Seviyeler
            </Link>
            <Link to="/notes" className={isActive('/notes') ? 'active' : ''}>
              <BookOpen size={16} style={{ marginRight: '6px', verticalAlign: 'middle' }} />
              Ders Notları
            </Link>
            <Link to="/leaderboard" className={isActive('/leaderboard') ? 'active' : ''}>
              <Trophy size={16} style={{ marginRight: '6px', verticalAlign: 'middle' }} />
              Liderlik
            </Link>
          </>
        ) : null}
      </div>

      <div className="nav-user">
        {user ? (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#00f0ff', fontFamily: 'Orbitron', fontSize: '0.9rem' }}>
              <User size={16} />
              <span>{user.username}</span>
              <span style={{ color: '#bd00ff', marginLeft: '10px' }}>[ {user.score} PTS ]</span>
            </div>
            <button className="btn btn-secondary" onClick={handleLogout} style={{ padding: '8px 12px', fontSize: '0.8rem' }}>
              <LogOut size={14} />
              Oturumu Kapat
            </button>
          </>
        ) : (
          <>
            {location.pathname !== '/login' && (
              <Link to="/login" className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '0.8rem' }}>
                Giriş Yap
              </Link>
            )}
            {location.pathname !== '/register' && (
              <Link to="/register" className="btn btn-secondary" style={{ padding: '8px 16px', fontSize: '0.8rem' }}>
                Kayıt Ol
              </Link>
            )}
          </>
        )}
      </div>
    </nav>
  );
}
