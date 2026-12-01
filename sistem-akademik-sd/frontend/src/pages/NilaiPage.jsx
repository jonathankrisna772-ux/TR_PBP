import { useEffect, useState } from 'react';
import api from '../api/api';

export default function NilaiPage() {
  const [data, setData] = useState([]);
  const [siswaList, setSiswaList] = useState([]);
  const [mapelList, setMapelList] = useState([]);
  const initialForm = {
    siswa_id: '', mapel_id: '', semester: 'Ganjil', tahun_ajaran: '2026/2027',
    nilai_tugas: '', nilai_uts: '', nilai_uas: '', catatan: ''
  };
  const [form, setForm] = useState(initialForm);
  const [editId, setEditId] = useState(null);

  const fetchData = async () => {
    const [nRes, sRes, mRes] = await Promise.all([api.get('/nilai'), api.get('/siswa'), api.get('/mapel')]);
    setData(nRes.data);
    setSiswaList(sRes.data);
    setMapelList(mRes.data);
  };

  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) await api.put(`/nilai/${editId}`, form);
      else await api.post('/nilai', form);
      setForm(initialForm);
      setEditId(null);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menyimpan nilai');
    }
  };

  const handleEdit = (n) => {
    setForm({
      siswa_id: n.siswa_id, mapel_id: n.mapel_id, semester: n.semester, tahun_ajaran: n.tahun_ajaran,
      nilai_tugas: n.nilai_tugas, nilai_uts: n.nilai_uts, nilai_uas: n.nilai_uas, catatan: n.catatan || ''
    });
    setEditId(n.id);
  };

  const handleDelete = async (id) => {
    if (confirm('Hapus data nilai ini?')) {
      await api.delete(`/nilai/${id}`);
      fetchData();
    }
  };

  return (
    <div>
      <h1>Input & Kelola Nilai</h1>
      <form onSubmit={handleSubmit} className="card form-grid">
        <select value={form.siswa_id} onChange={(e) => setForm({ ...form, siswa_id: e.target.value })} required>
          <option value="">-- Pilih Siswa --</option>
          {siswaList.map((s) => <option key={s.id} value={s.id}>{s.nisn} - {s.nama}</option>)}
        </select>
        <select value={form.mapel_id} onChange={(e) => setForm({ ...form, mapel_id: e.target.value })} required>
          <option value="">-- Pilih Mata Pelajaran --</option>
          {mapelList.map((m) => <option key={m.id} value={m.id}>{m.nama_mapel} (KKM: {m.kkm})</option>)}
        </select>
        <select value={form.semester} onChange={(e) => setForm({ ...form, semester: e.target.value })}>
          <option value="Ganjil">Semester Ganjil</option>
          <option value="Genap">Semester Genap</option>
        </select>
        <input placeholder="Tahun Ajaran (2026/2027)" value={form.tahun_ajaran} onChange={(e) => setForm({ ...form, tahun_ajaran: e.target.value })} required />
        <input type="number" min="0" max="100" placeholder="Nilai Tugas (30%)" value={form.nilai_tugas} onChange={(e) => setForm({ ...form, nilai_tugas: e.target.value })} required />
        <input type="number" min="0" max="100" placeholder="Nilai UTS (30%)" value={form.nilai_uts} onChange={(e) => setForm({ ...form, nilai_uts: e.target.value })} required />
        <input type="number" min="0" max="100" placeholder="Nilai UAS (40%)" value={form.nilai_uas} onChange={(e) => setForm({ ...form, nilai_uas: e.target.value })} required />
        <input placeholder="Catatan Guru / Deskripsi Capaian" value={form.catatan} onChange={(e) => setForm({ ...form, catatan: e.target.value })} />
        <div className="form-actions">
          <button type="submit" className="btn-primary">{editId ? 'Update' : 'Simpan'} Nilai</button>
          {editId && <button type="button" className="btn-secondary" onClick={() => { setEditId(null); setForm(initialForm); }}>Batal</button>}
        </div>
      </form>

      <div className="card table-responsive">
        <table>
          <thead>
            <tr>
              <th>Siswa</th><th>Mapel</th><th>Semester</th><th>Tugas</th><th>UTS</th><th>UAS</th>
              <th>Nilai Akhir</th><th>Predikat</th><th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {data.map((n) => (
              <tr key={n.id}>
                <td>{n.nama_siswa}</td><td>{n.nama_mapel}</td><td>{n.semester} ({n.tahun_ajaran})</td>
                <td>{n.nilai_tugas}</td><td>{n.nilai_uts}</td><td>{n.nilai_uas}</td>
                <td><strong>{n.nilai_akhir}</strong></td>
                <td><span className={`predikat p-${n.predikat}`}>{n.predikat}</span></td>
                <td>
                  <button onClick={() => handleEdit(n)} className="btn-warning btn-sm">Edit</button>{' '}
                  <button onClick={() => handleDelete(n.id)} className="btn-danger btn-sm">Hapus</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}