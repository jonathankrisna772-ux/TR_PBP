import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/api';

export default function Dashboard() {
  const [stats, setStats] = useState({ totalSiswa: 0, totalGuru: 0, totalKelas: 0, totalMapel: 0 });
  const [siswaPerKelas, setSiswaPerKelas] = useState([]);
  const [predikatDist, setPredikatDist] = useState({ A: 0, B: 0, C: 0, D: 0 });
  const [totalNilai, setTotalNilai] = useState(0);
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    Promise.all([api.get('/dashboard'), api.get('/siswa'), api.get('/nilai')])
      .then(([dRes, sRes, nRes]) => {
        setStats(dRes.data);

        // Hitung jumlah siswa per kelas
        const kelasMap = {};
        sRes.data.forEach((s) => {
          const k = s.nama_kelas || 'Belum Ada Kelas';
          kelasMap[k] = (kelasMap[k] || 0) + 1;
        });
        setSiswaPerKelas(Object.entries(kelasMap));

        // Hitung distribusi predikat nilai
        const pMap = { A: 0, B: 0, C: 0, D: 0 };
        nRes.data.forEach((n) => {
          if (pMap[n.predikat] !== undefined) pMap[n.predikat] += 1;
        });
        setPredikatDist(pMap);
        setTotalNilai(nRes.data.length);
      })
      .catch(console.error);
  }, []);

  const maxSiswaKelas = Math.max(...siswaPerKelas.map(([, c]) => c), 1);

  return (
    <div>
      <div className="hero-banner">
        <div>
          <h2>
            Selamat Datang, <span>{user.nama || 'Admin'}</span>
          </h2>
          <p>
            Pantau statistik akademik sekolah, kelola data master, input nilai otomatis, catat absensi, hingga cetak raport siswa dari satu pusat kendali.
          </p>
        </div>
        <div className="hero-actions">
          <Link to="/nilai" style={{ textDecoration: 'none' }}>
            <button className="btn-primary">+ Input Nilai</button>
          </Link>
          <Link to="/raport" style={{ textDecoration: 'none' }}>
            <button className="btn-outline">Cetak Raport</button>
          </Link>
        </div>
      </div>

      <div className="stats-grid">
        <Link to="/siswa" className="stat-card">
          <div>
            <h3>Total Siswa</h3>
            <p className="stat-number">{stats.totalSiswa}</p>
            <span className="stat-sub">Lihat data siswa →</span>
          </div>
          <div className="stat-icon">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </div>
        </Link>

        <Link to="/guru" className="stat-card dark-top">
          <div>
            <h3>Total Guru</h3>
            <p className="stat-number">{stats.totalGuru}</p>
            <span className="stat-sub">Lihat tenaga pendidik →</span>
          </div>
          <div className="stat-icon">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          </div>
        </Link>

        <Link to="/kelas" className="stat-card">
          <div>
            <h3>Total Kelas</h3>
            <p className="stat-number">{stats.totalKelas}</p>
            <span className="stat-sub">Kelola rombel kelas →</span>
          </div>
          <div className="stat-icon">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
          </div>
        </Link>

        <Link to="/mapel" className="stat-card dark-top">
          <div>
            <h3>Mata Pelajaran</h3>
            <p className="stat-number">{stats.totalMapel}</p>
            <span className="stat-sub">Atur KKM & kurikulum →</span>
          </div>
          <div className="stat-icon">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
            </svg>
          </div>
        </Link>
      </div>

      <div className="dashboard-split">
        <div className="card" style={{ marginBottom: 0 }}>
          <h3 style={{ margin: '0 0 16px', fontSize: 16, fontWeight: 800 }}>Sebaran Siswa per Kelas</h3>
          {siswaPerKelas.length === 0 ? (
            <p style={{ color: '#6b7280', fontSize: 13.5 }}>Belum ada data siswa.</p>
          ) : (
            <div className="bar-list">
              {siswaPerKelas.map(([namaKelas, jumlah]) => (
                <div key={namaKelas}>
                  <div className="bar-item-head">
                    <span>{namaKelas}</span>
                    <span className="pill pill-orange">{jumlah} siswa</span>
                  </div>
                  <div className="bar-track">
                    <div className="bar-fill" style={{ width: `${(jumlah / maxSiswaKelas) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card" style={{ marginBottom: 0 }}>
          <h3 style={{ margin: '0 0 16px', fontSize: 16, fontWeight: 800 }}>
            Distribusi Predikat Nilai ({totalNilai} Entri)
          </h3>
          <div className="bar-list">
            {['A', 'B', 'C', 'D'].map((p) => {
              const count = predikatDist[p];
              const pct = totalNilai > 0 ? Math.round((count / totalNilai) * 100) : 0;
              return (
                <div key={p}>
                  <div className="bar-item-head">
                    <span>
                      <span className={`predikat p-${p}`} style={{ width: 22, height: 22, fontSize: 11, marginRight: 8 }}>
                        {p}
                      </span>
                      Predikat {p}
                    </span>
                    <span>
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="bar-track">
                    <div
                      className={`bar-fill ${p === 'C' || p === 'D' ? 'dark' : ''}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: 22 }}>
        <h3 style={{ margin: '0 0 14px', fontSize: 16, fontWeight: 800 }}>Akses Cepat Modul</h3>
        <div className="quick-grid">
          <Link to="/siswa" className="quick-card">
            <strong>Manajemen Siswa</strong>
            <span>Tambah, ubah, dan filter siswa berdasarkan kelas.</span>
          </Link>
          <Link to="/nilai" className="quick-card">
            <strong>Penilaian Otomatis</strong>
            <span>Kalkulasi nilai akhir (30/30/40) & predikat real-time.</span>
          </Link>
          <Link to="/absensi" className="quick-card">
            <strong>Pencatatan Absensi</strong>
            <span>Rekap harian Hadir, Sakit, Izin, dan Alpa per semester.</span>
          </Link>
          <Link to="/raport" className="quick-card">
            <strong>Cetak Raport PDF</strong>
            <span>Pratinjau & cetak raport resmi siap tanda tangan.</span>
          </Link>
        </div>
      </div>
    </div>
  );
}