import { useEffect, useState } from 'react';
import api from '../api/api';

export default function GuruPage() {
  const [data, setData] = useState([]);
  const [form, setForm] = useState({ nip: '', nama: '', jenis_kelamin: 'Laki-laki', no_hp: '', alamat: '' });
  const [editId, setEditId] = useState(null);
  const isAdmin = JSON.parse(localStorage.getItem('user') || '{}').role === 'admin';

  const fetchData = async () => {
    const res = await api.get('/guru');
    setData(res.data);
  };

  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) await api.put(`/guru/${editId}`, form);
      else await api.post('/guru', form);
      setForm({ nip: '', nama: '', jenis_kelamin: 'Laki-laki', no_hp: '', alamat: '' });
      setEditId(null);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menyimpan data');
    }
  };

  const handleEdit = (item) => {
    setForm({ nip: item.nip, nama: item.nama, jenis_kelamin: item.jenis_kelamin, no_hp: item.no_hp || '', alamat: item.alamat || '' });
    setEditId(item.id);
  };

  const handleDelete = async (id) => {
    if (confirm('Hapus data guru ini?')) {
      await api.delete(`/guru/${id}`);
      fetchData();
    }
  };

  return (
    <div>
      <h1>Data Guru</h1>
      {isAdmin && (
        <form onSubmit={handleSubmit} className="card form-grid">
          <input placeholder="NIP" value={form.nip} onChange={(e) => setForm({ ...form, nip: e.target.value })} required />
          <input placeholder="Nama Lengkap" value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} required />
          <select value={form.jenis_kelamin} onChange={(e) => setForm({ ...form, jenis_kelamin: e.target.value })}>
            <option value="Laki-laki">Laki-laki</option>
            <option value="Perempuan">Perempuan</option>
          </select>
          <input placeholder="No HP" value={form.no_hp} onChange={(e) => setForm({ ...form, no_hp: e.target.value })} />
          <input placeholder="Alamat" value={form.alamat} onChange={(e) => setForm({ ...form, alamat: e.target.value })} />
          <div className="form-actions">
            <button type="submit" className="btn-primary">{editId ? 'Update' : 'Tambah'} Guru</button>
            {editId && <button type="button" className="btn-secondary" onClick={() => { setEditId(null); setForm({ nip: '', nama: '', jenis_kelamin: 'Laki-laki', no_hp: '', alamat: '' }); }}>Batal</button>}
          </div>
        </form>
      )}
      <div className="card table-responsive">
        <table>
          <thead>
            <tr>
              <th>NIP</th><th>Nama</th><th>L/P</th><th>No HP</th><th>Alamat</th>
              {isAdmin && <th>Aksi</th>}
            </tr>
          </thead>
          <tbody>
            {data.map((g) => (
              <tr key={g.id}>
                <td>{g.nip}</td><td>{g.nama}</td><td>{g.jenis_kelamin}</td><td>{g.no_hp}</td><td>{g.alamat}</td>
                {isAdmin && (
                  <td>
                    <button onClick={() => handleEdit(g)} className="btn-warning btn-sm">Edit</button>{' '}
                    <button onClick={() => handleDelete(g.id)} className="btn-danger btn-sm">Hapus</button>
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