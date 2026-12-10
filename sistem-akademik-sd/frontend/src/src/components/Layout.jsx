import { Link, useLocation, useNavigate } from 'react-router-dom';

export default function Layout({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const menus = [
    { path: '/', label: 'Dashboard' },
    { path: '/siswa', label: 'Data Siswa' },
    { path: '/guru', label: 'Data Guru' },
    { path: '/kelas', label: 'Data Kelas' },
    { path: '/mapel', label: 'Mata Pelajaran' },
    { path: '/nilai', label: 'Input Nilai' },
    { path: '/absensi', label: 'Absensi Siswa' },
    { path: '/raport', label: 'Cetak Raport' },
  ];

  const today = new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="app-container">
      <aside className="sidebar no-print">
        <div className="brand-box">
          <img src="/logo-wareg.png" alt="Logo Wareg Studio" className="brand-logo" />
          <div className="brand-text">
            <h2>SIAKAD SD</h2>
            <p>WAREG STUDIO</p>
          </div>
        </div>

        <nav className="nav-menu">
          {menus.map((m) => (
            <Link
              key={m.path}
              to={m.path}
              className={`nav-link ${location.pathname === m.path ? 'active' : ''}`}
            >
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: location.pathname === m.path ? '#141414' : '#ff8c00',
                  flexShrink: 0,
                }}
              />
              <span>{m.label}</span>
            </Link>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-info">
            <span className="user-name">{user.nama || 'Pengguna'}</span>
            <span className="badge">{user.role?.toUpperCase()}</span>
          </div>
          <button onClick={handleLogout} className="btn-danger full-width">
            Keluar
          </button>
        </div>
      </aside>

      <div className="content-wrapper">
        <header className="topbar no-print">
          <div className="topbar-title">
            Sistem Informasi Akademik & Raport SD <span>• Wareg Studio</span>
          </div>
          <div className="topbar-date">{today}</div>
        </header>
        <main className="main-content">{children}</main>
      </div>
    </div>
  );
}