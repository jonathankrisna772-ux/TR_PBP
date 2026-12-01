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

  return (
    <div className="app-container">
      <aside className="sidebar no-print">
        <div className="brand">
          <h2>SIAKAD SD</h2>
          <p>Sistem Akademik & Raport</p>
        </div>
        <nav className="nav-menu">
          {menus.map((m) => (
            <Link
              key={m.path}
              to={m.path}
              className={`nav-link ${location.pathname === m.path ? 'active' : ''}`}
            >
              {m.label}
            </Link>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="user-info">
            <strong>{user.nama}</strong>
            <span className="badge">{user.role?.toUpperCase()}</span>
          </div>
          <button onClick={handleLogout} className="btn-danger full-width">
            Keluar
          </button>
        </div>
      </aside>
      <main className="main-content">{children}</main>
    </div>
  );
}