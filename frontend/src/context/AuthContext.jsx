import React, { createContext, useState, useEffect, useContext } from 'react';
import API from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Sayfa yüklendiğinde token varsa kullanıcıyı doğrula
  useEffect(() => {
    const checkUserLoggedIn = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const res = await API.get('/auth/me');
          setUser(res.data);
        } catch (error) {
          console.error('Oturum doğrulama başarısız:', error);
          localStorage.removeItem('token');
          setUser(null);
        }
      }
      setLoading(false);
    };

    checkUserLoggedIn();
  }, []);

  // Giriş Yap
  const login = async (email, password) => {
    try {
      const res = await API.post('/auth/login', { email, password });
      localStorage.setItem('token', res.data.token);
      setUser({
        _id: res.data._id,
        username: res.data.username,
        email: res.data.email,
        score: res.data.score,
        quizCompleted: res.data.quizCompleted,
        quizScore: res.data.quizScore,
        completedLevels: res.data.completedLevels,
        purchasedHints: res.data.purchasedHints || [],
      });
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Giriş yapılamadı. Bilgilerinizi kontrol edin.',
      };
    }
  };

  // Kayıt Ol
  const register = async (username, email, password) => {
    try {
      const res = await API.post('/auth/register', { username, email, password });
      localStorage.setItem('token', res.data.token);
      setUser({
        _id: res.data._id,
        username: res.data.username,
        email: res.data.email,
        score: res.data.score,
        quizCompleted: res.data.quizCompleted,
        quizScore: res.data.quizScore,
        completedLevels: res.data.completedLevels,
        purchasedHints: res.data.purchasedHints || [],
      });
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Kayıt işlemi başarısız oldu.',
      };
    }
  };

  // Çıkış Yap
  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  // Onboarding quizini tamamla
  const completeQuiz = async (score) => {
    try {
      const res = await API.post('/auth/complete-quiz', { score });
      setUser(res.data);
      return { success: true };
    } catch (error) {
      console.error('Quiz tamamlanamadı:', error);
      return { success: false };
    }
  };

  // Skoru ve tamamlanan seviyeleri manuel güncellemek için yardımcı
  const updateUserScore = (newScore, completedLevels) => {
    setUser((prev) => (prev ? { ...prev, score: newScore, completedLevels } : null));
  };

  // İpucu satın al
  const purchaseHintApi = async (levelId, hintIndex) => {
    try {
      const res = await API.post('/auth/purchase-hint', { levelId, hintIndex });
      setUser((prev) => (prev ? { ...prev, score: res.data.score, purchasedHints: res.data.purchasedHints } : null));
      return { success: true, message: res.data.message };
    } catch (error) {
      console.error('İpucu satın alınamadı:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'İpucu satın alma işlemi başarısız oldu.',
      };
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, completeQuiz, updateUserScore, purchaseHintApi }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
