import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/api';
import { useToast } from '../components/UI';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const showToast = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/login', { username, password });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      showToast(`Selamat datang, ${res.data.user.nama}!`, 'success');
      navigate('/');
    } catch (err) {
      console.error('Login error:', err);
      setError(err.response?.data?.message || 'Login gagal. Pastikan server backend aktif di port 5001.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (u, p) => {
    setUsername(u);
    setPassword(p);
    setError('');
  };

  return (
    <div className="login-page">
      <form onSubmit={handleSubmit} className="login-card">
        <div className="login-logo-wrap">
          <img src="/logo-wareg.png" alt="Wareg Studio" className="login-logo" />
        </div>
        <h2>SIAKAD & Raport SD</h2>
        <p className="subtitle">Portal Manajemen Akademik Sekolah Dasar</p>

        {error && <div className="alert-error">{error}</div>}

        <div className="form-field" style={{ marginBottom: 15 }}>
          <label>Username</label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Masukkan username"
            required
          />
        </div>

        <div className="form-field" style={{ marginBottom: 20 }}>
          <label>Password</label>
          <div className="password-wrap">
            <input
              type={showPass ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan password"
              required
            />
            <button
              type="button"
              className="eye-btn"
              onClick={() => setShowPass(!showPass)}
              title="Lihat / Sembunyikan Password"
            >
              {showPass ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                  <line x1="1" y1="1" x2="23" y2="23" />
                </svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              )}
            </button>
          </div>
        </div>

        <button type="submit" className="btn-primary full-width" disabled={loading}>
          {loading ? 'Memproses...' : 'Masuk ke Dashboard'}
        </button>

        <div className="demo-box">
          <p>Isi Cepat Akun Demo (Klik Salah Satu)</p>
          <div className="demo-btns">
            <button type="button" className="btn-dark" onClick={() => fillDemo('admin', 'admin123')}>
              Admin (Full)
            </button>
            <button type="button" className="btn-outline" onClick={() => fillDemo('guru', 'guru123')}>
              Guru (Nilai)
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}