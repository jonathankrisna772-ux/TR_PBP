import { useEffect, useState } from 'react';
import api from '../api/api';

export default function RaportPage() {
  const [siswaList, setSiswaList] = useState([]);
  const [siswaId, setSiswaId] = useState('');
  const [semester, setSemester] = useState('Ganjil');
  const [tahunAjaran, setTahunAjaran] = useState('2026/2027');
  const [raport, setRaport] = useState(null);

  useEffect(() => {
    api.get('/siswa').then((res) => setSiswaList(res.data));
  }, []);

  const handleLoadRaport = async (e) => {
    e.preventDefault();
    if (!siswaId) return;
    try {
      const res = await api.get(`/raport/${siswaId}`, {
        params: { semester, tahun_ajaran: tahunAjaran },
      });
      setRaport(res.data);
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal memuat raport');
    }
  };

  const getDeskripsiDefault = (predikat, mapel) => {
    if (predikat === 'A') return `Sangat baik dalam memahami dan menerapkan materi ${mapel}.`;
    if (predikat === 'B') return `Baik dalam memahami kompetensi dasar pada mata pelajaran ${mapel}.`;
    if (predikat === 'C') return `Cukup baik pada mata pelajaran ${mapel}, perlu latihan tambahan.`;
    return `Memerlukan bimbingan lebih lanjut dalam memahami materi ${mapel}.`;
  };

  return (
    <div>
      <div className="no-print">
        <h1>Cetak Raport Siswa</h1>
        <form onSubmit={handleLoadRaport} className="card form-grid">
          <select value={siswaId} onChange={(e) => setSiswaId(e.target.value)} required>
            <option value="">-- Pilih Siswa --</option>
            {siswaList.map((s) => (
              <option key={s.id} value={s.id}>{s.nisn} - {s.nama} ({s.nama_kelas || 'Tanpa Kelas'})</option>
            ))}
          </select>
          <select value={semester} onChange={(e) => setSemester(e.target.value)}>
            <option value="Ganjil">Semester Ganjil</option>
            <option value="Genap">Semester Genap</option>
          </select>
          <input value={tahunAjaran} onChange={(e) => setTahunAjaran(e.target.value)} placeholder="Tahun Ajaran" required />
          <div className="form-actions">
            <button type="submit" className="btn-primary">Tampilkan Raport</button>
            {raport && (
              <button type="button" onClick={() => window.print()} className="btn-success">
                Cetak / Simpan PDF
              </button>
            )}
          </div>
        </form>
      </div>

      {raport && (
        <div className="raport-sheet card">
          <div className="raport-header">
            <h2>LAPORAN HASIL BELAJAR PESERTA DIDIK (RAPORT)</h2>
            <h3>SD NEGERI HARAPAN BANGSA</h3>
            <p>Jl. Pendidikan No. 1, Salatiga | NPSN: 20328401</p>
          </div>
          <hr />

          <div className="raport-meta">
            <div>
              <p><strong>Nama Siswa:</strong> {raport.siswa.nama}</p>
              <p><strong>NISN:</strong> {raport.siswa.nisn}</p>
              <p><strong>Kelas:</strong> {raport.siswa.nama_kelas || '-'}</p>
            </div>
            <div>
              <p><strong>Semester:</strong> {raport.semester}</p>
              <p><strong>Tahun Ajaran:</strong> {raport.tahun_ajaran}</p>
              <p><strong>Wali Kelas:</strong> {raport.siswa.wali_kelas || '-'}</p>
            </div>
          </div>

          <h4>A. Capaian Nilai Akademik</h4>
          <table className="raport-table">
            <thead>
              <tr>
                <th>No</th>
                <th>Mata Pelajaran</th>
                <th>KKM</th>
                <th>Nilai Akhir</th>
                <th>Predikat</th>
                <th>Deskripsi Capaian</th>
              </tr>
            </thead>
            <tbody>
              {raport.nilai.length === 0 ? (
                <tr><td colSpan="6" style={{ textAlign: 'center' }}>Belum ada nilai pada semester ini.</td></tr>
              ) : (
                raport.nilai.map((n, idx) => (
                  <tr key={n.id}>
                    <td>{idx + 1}</td>
                    <td>{n.nama_mapel}</td>
                    <td>{n.kkm}</td>
                    <td><strong>{n.nilai_akhir}</strong></td>
                    <td>{n.predikat}</td>
                    <td>{n.catatan || getDeskripsiDefault(n.predikat, n.nama_mapel)}</td>
                  </tr>
                ))
              )}
              {raport.nilai.length > 0 && (
                <tr>
                  <td colSpan="3"><strong>Nilai Rata-Rata</strong></td>
                  <td colSpan="3"><strong>{raport.rata_rata}</strong></td>
                </tr>
              )}
            </tbody>
          </table>

          <h4>B. Ketidakhadiran</h4>
          <table className="raport-table small-table">
            <tbody>
              <tr><td>Sakit</td><td>{raport.rekap_absensi.sakit} hari</td></tr>
              <tr><td>Izin</td><td>{raport.rekap_absensi.izin} hari</td></tr>
              <tr><td>Tanpa Keterangan (Alpa)</td><td>{raport.rekap_absensi.alpa} hari</td></tr>
            </tbody>
          </table>

          <div className="raport-signatures">
            <div>
              <p>Mengetahui,<br />Orang Tua / Wali</p>
              <div className="sign-space"></div>
              <p><strong>{raport.siswa.nama_ortu || '........................'}</strong></p>
            </div>
            <div>
              <p>Salatiga, {new Date().toLocaleDateString('id-ID')}<br />Wali Kelas</p>
              <div className="sign-space"></div>
              <p><strong>{raport.siswa.wali_kelas || '........................'}</strong></p>
              <small>NIP. {raport.siswa.nip_wali_kelas || '-'}</small>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}