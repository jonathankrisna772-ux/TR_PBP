import { useEffect, useState } from 'react';
import api from '../api/api';

export default function AbsensiPage() {
  const [data, setData] = useState([]);
  const [siswaList, setSiswaList] = useState([]);
  const today = new Date().toISOString().split('T')[0];
  const initialForm = { siswa_id: '', tanggal: today, semester: 'Ganjil', status: 'Hadir', keterangan: '' };
  const [form, setForm] = useState(initialForm);
  const [editId, setEditId] = useState(null);

  const fetchData = async () => {
    const [aRes, sRes] = await Promise.all([api.get('/absensi'), api.get('/siswa')]);
    setData(aRes.data);
    setSiswaList(sRes.data);
  };

  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) await api.put(`/absensi/${editId}`, form);
      else await api.post('/absensi', form);
      setForm(initialForm);
      setEditId(null);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menyimpan absensi');
    }
  };

  const handleEdit = (a) => {
    setForm({
      siswa_id: a.siswa_id,
      tanggal: a.tanggal.split('T')[0],
      semester: a.semester,
      status: a.status,
      keterangan: a.keterangan || '',
    });
    setEditId(a.id);
  };

  const handleDelete = async (id) => {
    if (confirm('Hapus catatan absensi ini?')) {
      await api.delete(`/absensi/${id}`);
      fetchData();
    }
  };

  return (
    <div>
      <h1>Absensi Siswa</h1>
      <form onSubmit={handleSubmit} className="card form-grid">
        <select value={form.siswa_id} onChange={(e) => setForm({ ...form, siswa_id: e.target.value })} required>
          <option value="">-- Pilih Siswa --</option>
          {siswaList.map((s) => <option key={s.id} value={s.id}>{s.nisn} - {s.nama}</option>)}
        </select>
        <input type="date" value={form.tanggal} onChange={(e) => setForm({ ...form, tanggal: e.target.value })} required />
        <select value={form.semester} onChange={(e) => setForm({ ...form, semester: e.target.value })}>
          <option value="Ganjil">Semester Ganjil</option>
          <option value="Genap">Semester Genap</option>
        </select>
        <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
          <option value="Hadir">Hadir</option>
          <option value="Sakit">Sakit</option>
          <option value="Izin">Izin</option>
          <option value="Alpa">Alpa</option>
        </select>
        <input placeholder="Keterangan (opsional)" value={form.keterangan} onChange={(e) => setForm({ ...form, keterangan: e.target.value })} />
        <div className="form-actions">
          <button type="submit" className="btn-primary">{editId ? 'Update' : 'Catat'} Absensi</button>
          {editId && <button type="button" className="btn-secondary" onClick={() => { setEditId(null); setForm(initialForm); }}>Batal</button>}
        </div>
      </form>

      <div className="card table-responsive">
        <table>
          <thead>
            <tr><th>Tanggal</th><th>Siswa</th><th>Semester</th><th>Status</th><th>Keterangan</th><th>Aksi</th></tr>
          </thead>
          <tbody>
            {data.map((a) => (
              <tr key={a.id}>
                <td>{a.tanggal.split('T')[0]}</td><td>{a.nama_siswa}</td><td>{a.semester}</td>
                <td><strong>{a.status}</strong></td><td>{a.keterangan || '-'}</td>
                <td>
                  <button onClick={() => handleEdit(a)} className="btn-warning btn-sm">Edit</button>{' '}
                  <button onClick={() => handleDelete(a.id)} className="btn-danger btn-sm">Hapus</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}