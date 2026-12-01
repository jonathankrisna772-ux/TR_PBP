import { useEffect, useState } from 'react';
import api from '../api/api';

export default function Dashboard() {
  const [stats, setStats] = useState({ totalSiswa: 0, totalGuru: 0, totalKelas: 0, totalMapel: 0 });
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    api.get('/dashboard').then((res) => setStats(res.data)).catch(console.error);
  }, []);

  return (
    <div>
      <h1>Dashboard Akademik SD</h1>
      <p>Selamat datang, <strong>{user.nama}</strong> ({user.role}).</p>

      <div className="stats-grid">
        <div className="stat-card blue">
          <h3>Total Siswa</h3>
          <p className="stat-number">{stats.totalSiswa}</p>
        </div>
        <div className="stat-card green">
          <h3>Total Guru</h3>
          <p className="stat-number">{stats.totalGuru}</p>
        </div>
        <div className="stat-card orange">
          <h3>Total Kelas</h3>
          <p className="stat-number">{stats.totalKelas}</p>
        </div>
        <div className="stat-card purple">
          <h3>Mata Pelajaran</h3>
          <p className="stat-number">{stats.totalMapel}</p>
        </div>
      </div>
    </div>
  );
}