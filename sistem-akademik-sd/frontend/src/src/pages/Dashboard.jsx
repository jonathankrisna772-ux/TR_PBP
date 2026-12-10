import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/api';

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalSiswa: 0,
    totalGuru: 0,
    totalKelas: 0,
    totalMapel: 0,
  });
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    api.get('/dashboard').then((res) => setStats(res.data)).catch(console.error);
  }, []);

  return (
    <div>
      <h1>Dashboard Akademik SD</h1>

      <div className="hero-banner">
        <div>
          <h2>
            Selamat Datang, <span>{user.nama || 'Admin'}</span>
          </h2>
          <p>
            Kelola data siswa, guru, kelas, nilai, absensi, dan cetak raport secara terpadu dalam satu sistem.
          </p>
        </div>
        <div className="hero-badge">Role Aktif: {user.role?.toUpperCase()}</div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div>
            <h3>Total Siswa</h3>
            <p className="stat-number">{stats.totalSiswa}</p>
          </div>
          <div className="stat-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </div>
        </div>

        <div className="stat-card dark-accent">
          <div>
            <h3>Total Guru</h3>
            <p className="stat-number">{stats.totalGuru}</p>
          </div>
          <div className="stat-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          </div>
        </div>

        <div className="stat-card">
          <div>
            <h3>Total Kelas</h3>
            <p className="stat-number">{stats.totalKelas}</p>
          </div>
          <div className="stat-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
          </div>
        </div>

        <div className="stat-card dark-accent">
          <div>
            <h3>Mata Pelajaran</h3>
            <p className="stat-number">{stats.totalMapel}</p>
          </div>
          <div className="stat-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
            </svg>
          </div>
        </div>
      </div>

      <div className="card">
        <h3 style={{ margin: '0 0 14px', fontSize: '16px', fontWeight: 800 }}>
          Akses Cepat Modul Akademik
        </h3>
        <div className="quick-grid">
          <Link to="/siswa" className="quick-card">
            <h4>Kelola Data Siswa</h4>
            <p>Tambah, perbarui, dan atur penempatan kelas siswa.</p>
          </Link>
          <Link to="/nilai" className="quick-card">
            <h4>Input Nilai & Predikat</h4>
            <p>Hitung nilai akhir (Tugas, UTS, UAS) dan predikat otomatis.</p>
          </Link>
          <Link to="/absensi" className="quick-card">
            <h4>Rekap Absensi Harian</h4>
            <p>Catat kehadiran, sakit, izin, dan alpa per semester.</p>
          </Link>
          <Link to="/raport" className="quick-card">
            <h4>Cetak Raport Siswa</h4>
            <p>Pratinjau dan cetak laporan hasil belajar siswa ke PDF.</p>
          </Link>
        </div>
      </div>
    </div>
  );
}