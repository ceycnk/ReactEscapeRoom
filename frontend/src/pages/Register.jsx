import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserPlus, Mail, Lock, User as UserIcon, AlertCircle } from 'lucide-react';

export default function Register() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!username || !email || !password) {
      return setError('Lütfen tüm alanları doldurun.');
    }

    if (password.length < 6) {
      return setError('Şifre en az 6 karakter olmalıdır.');
    }

    setLoading(true);
    const result = await register(username, email, password);
    setLoading(false);

    if (result.success) {
      navigate('/levels');
    } else {
      setError(result.message);
    }
  };

  return (
    <div className="auth-page">
      <div className="glass-card auth-card">
        <h2>KAYIT OL</h2>
        {error && (
          <div className="alert alert-danger">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label>
              <UserIcon size={12} style={{ marginRight: '4px' }} />
              KULLANICI ADI
            </label>
            <input
              type="text"
              placeholder="Oyuncu adınız..."
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={loading}
            />
          </div>
          <div className="input-group">
            <label>
              <Mail size={12} style={{ marginRight: '4px' }} />
              E-POSTA ADRESİ
            </label>
            <input
              type="email"
              placeholder="e-posta@adresiniz.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
            />
          </div>
          <div className="input-group">
            <label>
              <Lock size={12} style={{ marginRight: '4px' }} />
              ŞİFRE
            </label>
            <input
              type="password"
              placeholder="••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '10px' }} disabled={loading}>
            <UserPlus size={18} />
            {loading ? 'KAYDEDİLİYOR...' : 'KAYIT OL VE OYNA'}
          </button>
        </form>
        <p>
          Zaten hesabınız var mı? <Link to="/login">Giriş Yap</Link>
        </p>
      </div>
    </div>
  );
}
