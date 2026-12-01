import { useEffect, useState } from 'react';
import api from '../api/api';

export default function MapelPage() {
  const [data, setData] = useState([]);
  const [form, setForm] = useState({ kode_mapel: '', nama_mapel: '', kkm: 75 });
  const [editId, setEditId] = useState(null);
  const isAdmin = JSON.parse(localStorage.getItem('user') || '{}').role === 'admin';

  const fetchData = async () => {
    const res = await api.get('/mapel');
    setData(res.data);
  };

  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) await api.put(`/mapel/${editId}`, form);
      else await api.post('/mapel', form);
      setForm({ kode_mapel: '', nama_mapel: '', kkm: 75 });
      setEditId(null);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menyimpan mata pelajaran');
    }
  };

  const handleEdit = (m) => {
    setForm({ kode_mapel: m.kode_mapel, nama_mapel: m.nama_mapel, kkm: m.kkm });
    setEditId(m.id);
  };

  const handleDelete = async (id) => {
    if (confirm('Hapus mata pelajaran ini?')) {
      await api.delete(`/mapel/${id}`);
      fetchData();
    }
  };

  return (
    <div>
      <h1>Mata Pelajaran</h1>
      {isAdmin && (
        <form onSubmit={handleSubmit} className="card form-grid">
          <input placeholder="Kode Mapel (cth: IPA)" value={form.kode_mapel} onChange={(e) => setForm({ ...form, kode_mapel: e.target.value })} required />
          <input placeholder="Nama Mata Pelajaran" value={form.nama_mapel} onChange={(e) => setForm({ ...form, nama_mapel: e.target.value })} required />
          <input type="number" placeholder="KKM" value={form.kkm} onChange={(e) => setForm({ ...form, kkm: Number(e.target.value) })} required />
          <div className="form-actions">
            <button type="submit" className="btn-primary">{editId ? 'Update' : 'Tambah'} Mapel</button>
            {editId && <button type="button" className="btn-secondary" onClick={() => { setEditId(null); setForm({ kode_mapel: '', nama_mapel: '', kkm: 75 }); }}>Batal</button>}
          </div>
        </form>
      )}
      <div className="card table-responsive">
        <table>
          <thead>
            <tr><th>Kode</th><th>Nama Mata Pelajaran</th><th>KKM</th>{isAdmin && <th>Aksi</th>}</tr>
          </thead>
          <tbody>
            {data.map((m) => (
              <tr key={m.id}>
                <td>{m.kode_mapel}</td><td>{m.nama_mapel}</td><td>{m.kkm}</td>
                {isAdmin && (
                  <td>
                    <button onClick={() => handleEdit(m)} className="btn-warning btn-sm">Edit</button>{' '}
                    <button onClick={() => handleDelete(m.id)} className="btn-danger btn-sm">Hapus</button>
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