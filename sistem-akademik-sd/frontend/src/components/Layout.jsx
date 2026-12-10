import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

const icons = {
  dashboard: (
    <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
    </svg>
  ),
  siswa: (
    <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  guru: (
    <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  ),
  kelas: (
    <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  ),
  mapel: (
    <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
    </svg>
  ),
  nilai: (
    <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 20V10" />
      <path d="M18 20V4" />
      <path d="M6 20v-4" />
    </svg>
  ),
  absensi: (
    <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <path d="M9 14l2 2 4-4" />
    </svg>
  ),
  raport: (
    <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="6 9 6 2 18 2 18 9" />
      <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
      <rect x="6" y="14" width="12" height="8" />
    </svg>
  ),
};

export default function Layout({ children }) {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const menus = [
    { path: '/', label: 'Dashboard', icon: icons.dashboard },
    { path: '/siswa', label: 'Data Siswa', icon: icons.siswa },
    { path: '/guru', label: 'Data Guru', icon: icons.guru },
    { path: '/kelas', label: 'Data Kelas', icon: icons.kelas },
    { path: '/mapel', label: 'Mata Pelajaran', icon: icons.mapel },
    { path: '/nilai', label: 'Input Nilai', icon: icons.nilai },
    { path: '/absensi', label: 'Absensi Siswa', icon: icons.absensi },
    { path: '/raport', label: 'Cetak Raport', icon: icons.raport },
  ];

  const today = new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const initial = (user.nama || 'U').charAt(0).toUpperCase();

  return (
    <div className="app-container">
      <aside className={`sidebar no-print ${collapsed ? 'collapsed' : ''}`}>
        <div className="brand-box">
          <img src="/logo-wareg.png" alt="Wareg Studio" className="brand-logo" />
          {!collapsed && (
            <div className="brand-text">
              <h2>SIAKAD SD</h2>
              <p>WAREG STUDIO</p>
            </div>
          )}
        </div>

        <nav className="nav-menu">
          {menus.map((m) => (
            <Link
              key={m.path}
              to={m.path}
              title={collapsed ? m.label : ''}
              className={`nav-link ${location.pathname === m.path ? 'active' : ''}`}
            >
              {m.icon}
              {!collapsed && <span>{m.label}</span>}
            </Link>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-card">
            <div className="avatar-circle">{initial}</div>
            {!collapsed && (
              <div className="user-meta">
                <span className="user-name">{user.nama || 'Pengguna'}</span>
                <span className="role-pill">{user.role?.toUpperCase()}</span>
              </div>
            )}
          </div>
          <button onClick={handleLogout} className="btn-danger full-width" title="Keluar">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            {!collapsed && <span>Keluar</span>}
          </button>
        </div>
      </aside>

      <div className="content-wrapper">
        <header className="topbar no-print">
          <div className="topbar-left">
            <button
              type="button"
              className="toggle-btn"
              onClick={() => setCollapsed(!collapsed)}
              title={collapsed ? 'Perluas Sidebar' : 'Perkecil Sidebar'}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>
            <div className="topbar-title">
              Sistem Informasi Akademik & Raport SD <span>• Wareg Studio</span>
            </div>
          </div>
          <div className="topbar-date">{today}</div>
        </header>

        <main className="main-content page-enter">{children}</main>
      </div>
    </div>
  );
}