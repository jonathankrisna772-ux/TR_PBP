import { useEffect, useState } from 'react';
import api from '../api/api';

export default function KelasPage() {
  const [data, setData] = useState([]);
  const [guruList, setGuruList] = useState([]);
  const [form, setForm] = useState({ nama_kelas: '', tingkat: 1, wali_kelas_id: '' });
  const [editId, setEditId] = useState(null);
  const isAdmin = JSON.parse(localStorage.getItem('user') || '{}').role === 'admin';

  const fetchData = async () => {
    const [kRes, gRes] = await Promise.all([api.get('/kelas'), api.get('/guru')]);
    setData(kRes.data);
    setGuruList(gRes.data);
  };

  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) await api.put(`/kelas/${editId}`, form);
      else await api.post('/kelas', form);
      setForm({ nama_kelas: '', tingkat: 1, wali_kelas_id: '' });
      setEditId(null);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menyimpan kelas');
    }
  };

  const handleEdit = (item) => {
    setForm({ nama_kelas: item.nama_kelas, tingkat: item.tingkat, wali_kelas_id: item.wali_kelas_id || '' });
    setEditId(item.id);
  };

  const handleDelete = async (id) => {
    if (confirm('Hapus data kelas ini?')) {
      await api.delete(`/kelas/${id}`);
      fetchData();
    }
  };

  return (
    <div>
      <h1>Data Kelas</h1>
      {isAdmin && (
        <form onSubmit={handleSubmit} className="card form-grid">
          <input placeholder="Nama Kelas (cth: Kelas 3A)" value={form.nama_kelas} onChange={(e) => setForm({ ...form, nama_kelas: e.target.value })} required />
          <select value={form.tingkat} onChange={(e) => setForm({ ...form, tingkat: Number(e.target.value) })}>
            {[1, 2, 3, 4, 5, 6].map((t) => <option key={t} value={t}>Tingkat {t}</option>)}
          </select>
          <select value={form.wali_kelas_id} onChange={(e) => setForm({ ...form, wali_kelas_id: e.target.value })}>
            <option value="">-- Pilih Wali Kelas --</option>
            {guruList.map((g) => <option key={g.id} value={g.id}>{g.nama}</option>)}
          </select>
          <div className="form-actions">
            <button type="submit" className="btn-primary">{editId ? 'Update' : 'Tambah'} Kelas</button>
            {editId && <button type="button" className="btn-secondary" onClick={() => { setEditId(null); setForm({ nama_kelas: '', tingkat: 1, wali_kelas_id: '' }); }}>Batal</button>}
          </div>
        </form>
      )}
      <div className="card table-responsive">
        <table>
          <thead>
            <tr><th>Nama Kelas</th><th>Tingkat</th><th>Wali Kelas</th>{isAdmin && <th>Aksi</th>}</tr>
          </thead>
          <tbody>
            {data.map((k) => (
              <tr key={k.id}>
                <td>{k.nama_kelas}</td><td>Kelas {k.tingkat}</td><td>{k.nama_wali_kelas || '-'}</td>
                {isAdmin && (
                  <td>
                    <button onClick={() => handleEdit(k)} className="btn-warning btn-sm">Edit</button>{' '}
                    <button onClick={() => handleDelete(k.id)} className="btn-danger btn-sm">Hapus</button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}