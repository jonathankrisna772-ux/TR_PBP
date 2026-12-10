import { useEffect, useState } from 'react';
import api from '../api/api';
import { useToast } from '../components/UI';

export default function RaportPage() {
  const [siswaList, setSiswaList] = useState([]);
  const [siswaId, setSiswaId] = useState('');
  const [semester, setSemester] = useState('Ganjil');
  const [tahunAjaran, setTahunAjaran] = useState('2026/2027');
  const [raport, setRaport] = useState(null);
  const [loading, setLoading] = useState(false);
  const showToast = useToast();

  useEffect(() => {
    api.get('/siswa').then((res) => setSiswaList(res.data)).catch(console.error);
  }, []);

  const handleLoadRaport = async (e) => {
    e.preventDefault();
    if (!siswaId) return;
    setLoading(true);
    try {
      const res = await api.get(`/raport/${siswaId}`, {
        params: { semester, tahun_ajaran: tahunAjaran },
      });
      setRaport(res.data);
      showToast('Raport siswa berhasil dimuat');
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal memuat raport', 'error');
    } finally {
      setLoading(false);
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
        <div className="page-header">
          <div className="page-title-group">
            <h1>Cetak Raport Siswa</h1>
            <p>Pilih siswa dan periode untuk menampilkan pratinjau raport resmi siap cetak / PDF</p>
          </div>
          {raport && (
            <button type="button" onClick={() => window.print()} className="btn-dark">
              Cetak / Simpan PDF
            </button>
          )}
        </div>

        <form onSubmit={handleLoadRaport} className="card">
          <div className="form-grid" style={{ gridTemplateColumns: '2fr 1fr 1fr auto', alignItems: 'end' }}>
            <div className="form-field">
              <label>Pilih Siswa</label>
              <select value={siswaId} onChange={(e) => setSiswaId(e.target.value)} required>
                <option value="">-- Pilih Siswa --</option>
                {siswaList.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nisn} - {s.nama} ({s.nama_kelas || 'Tanpa Kelas'})
                  </option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label>Semester</label>
              <select value={semester} onChange={(e) => setSemester(e.target.value)}>
                <option value="Ganjil">Semester Ganjil</option>
                <option value="Genap">Semester Genap</option>
              </select>
            </div>
            <div className="form-field">
              <label>Tahun Ajaran</label>
              <input value={tahunAjaran} onChange={(e) => setTahunAjaran(e.target.value)} required />
            </div>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Memuat...' : 'Tampilkan Raport'}
            </button>
          </div>
        </form>
      </div>

      {raport && (
        <div className="raport-sheet card page-enter">
          <div className="raport-kop">
            <img src="/logo-wareg.png" alt="Logo Sekolah" />
            <div className="raport-kop-text">
              <h2>LAPORAN HASIL BELAJAR PESERTA DIDIK (RAPORT)</h2>
              <h3>SD NEGERI HARAPAN BANGSA • WAREG STUDIO</h3>
              <p>Jl. Pendidikan No. 1, Salatiga | NPSN: 20328401</p>
            </div>
          </div>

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

          <h4 style={{ margin: '0 0 10px', fontSize: 15, fontWeight: 800 }}>
            A. Capaian Nilai Akademik
          </h4>
          <table className="raport-table" style={{ marginBottom: 24 }}>
            <thead>
              <tr>
                <th style={{ width: 45 }}>No</th>
                <th>Mata Pelajaran</th>
                <th style={{ width: 70 }}>KKM</th>
                <th style={{ width: 95 }}>Nilai Akhir</th>
                <th style={{ width: 85 }}>Predikat</th>
                <th>Deskripsi Capaian</th>
              </tr>
            </thead>
            <tbody>
              {raport.nilai.length === 0 ? (
                <tr>
                  <td colSpan="6" className="empty-state">
                    Belum ada nilai pada semester ini.
                  </td>
                </tr>
              ) : (
                raport.nilai.map((n, idx) => (
                  <tr key={n.id}>
                    <td>{idx + 1}</td>
                    <td><strong>{n.nama_mapel}</strong></td>
                    <td>{n.kkm}</td>
                    <td><strong>{n.nilai_akhir}</strong></td>
                    <td><span className={`predikat p-${n.predikat}`}>{n.predikat}</span></td>
                    <td>{n.catatan || getDeskripsiDefault(n.predikat, n.nama_mapel)}</td>
                  </tr>
                ))
              )}
              {raport.nilai.length > 0 && (
                <tr style={{ background: '#fff5e5' }}>
                  <td colSpan="3"><strong>Nilai Rata-Rata</strong></td>
                  <td colSpan="3"><strong>{raport.rata_rata}</strong></td>
                </tr>
              )}
            </tbody>
          </table>

          <h4 style={{ margin: '0 0 10px', fontSize: 15, fontWeight: 800 }}>
            B. Ketidakhadiran
          </h4>
          <table className="raport-table small-table">
            <tbody>
              <tr>
                <td>Sakit</td>
                <td><strong>{raport.rekap_absensi.sakit} hari</strong></td>
              </tr>
              <tr>
                <td>Izin</td>
                <td><strong>{raport.rekap_absensi.izin} hari</strong></td>
              </tr>
              <tr>
                <td>Tanpa Keterangan (Alpa)</td>
                <td><strong>{raport.rekap_absensi.alpa} hari</strong></td>
              </tr>
            </tbody>
          </table>

          <div className="raport-signatures">
            <div>
              <p>Mengetahui,<br />Orang Tua / Wali</p>
              <div className="sign-space" />
              <p><strong>{raport.siswa.nama_ortu || '........................'}</strong></p>
            </div>
            <div>
              <p>
                Salatiga, {new Date().toLocaleDateString('id-ID', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
                <br />
                Wali Kelas
              </p>
              <div className="sign-space" />
              <p><strong>{raport.siswa.wali_kelas || '........................'}</strong></p>
              <small>NIP. {raport.siswa.nip_wali_kelas || '-'}</small>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}