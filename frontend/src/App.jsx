import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import Levels from './pages/Levels';
import PlayBoard from './pages/PlayBoard';
import Leaderboard from './pages/Leaderboard';
import Quiz from './pages/Quiz';
import Notes from './pages/Notes';

// Korumalı Rota Bileşeni
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', fontFamily: 'Orbitron', color: '#00f0ff', backgroundColor: '#080b11' }}>
        SİSTEM BAĞLANTISI KURULUYOR...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Eğer kullanıcı quiz'i tamamlamadıysa ve şu an quiz sayfasında değilse quiz'e yönlendir
  if (!user.quizCompleted && location.pathname !== '/quiz') {
    return <Navigate to="/quiz" replace />;
  }

  return children;
};

// Ziyaretçi Rotası (Giriş yapmışsa ana sayfaya yönlendirir)
const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', fontFamily: 'Orbitron', color: '#00f0ff', backgroundColor: '#080b11' }}>
        SİSTEM BAĞLANTISI KURULUYOR...
      </div>
    );
  }

  return !user ? children : <Navigate to="/levels" replace />;
};

export default function App() {
  return (
    <>
      <Navbar />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Routes>
          {/* Giriş Sayfaları */}
          <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
          <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />

          {/* Korumalı Oyun Sayfaları */}
          <Route path="/quiz" element={<ProtectedRoute><Quiz /></ProtectedRoute>} />
          <Route path="/levels" element={<ProtectedRoute><Levels /></ProtectedRoute>} />
          <Route path="/play/:levelNumber" element={<ProtectedRoute><PlayBoard /></ProtectedRoute>} />
          <Route path="/notes" element={<ProtectedRoute><Notes /></ProtectedRoute>} />
          <Route path="/leaderboard" element={<ProtectedRoute><Leaderboard /></ProtectedRoute>} />

          {/* Varsayılan Yönlendirme */}
          <Route path="/" element={<Navigate to="/levels" replace />} />
          <Route path="*" element={<Navigate to="/levels" replace />} />
        </Routes>
      </div>
    </>
  );
}
