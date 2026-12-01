import { useEffect, useState } from 'react';
import api from '../api/api';

export default function SiswaPage() {
  const [data, setData] = useState([]);
  const [kelasList, setKelasList] = useState([]);
  const initialForm = { nisn: '', nama: '', jenis_kelamin: 'Laki-laki', tanggal_lahir: '', alamat: '', nama_ortu: '', kelas_id: '' };
  const [form, setForm] = useState(initialForm);
  const [editId, setEditId] = useState(null);
  const isAdmin = JSON.parse(localStorage.getItem('user') || '{}').role === 'admin';

  const fetchData = async () => {
    const [sRes, kRes] = await Promise.all([api.get('/siswa'), api.get('/kelas')]);
    setData(sRes.data);
    setKelasList(kRes.data);
  };

  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) await api.put(`/siswa/${editId}`, form);
      else await api.post('/siswa', form);
      setForm(initialForm);
      setEditId(null);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menyimpan siswa');
    }
  };

  const handleEdit = (s) => {
    setForm({
      nisn: s.nisn,
      nama: s.nama,
      jenis_kelamin: s.jenis_kelamin,
      tanggal_lahir: s.tanggal_lahir ? s.tanggal_lahir.split('T')[0] : '',
      alamat: s.alamat || '',
      nama_ortu: s.nama_ortu || '',
      kelas_id: s.kelas_id || '',
    });
    setEditId(s.id);
  };

  const handleDelete = async (id) => {
    if (confirm('Hapus data siswa ini?')) {
      await api.delete(`/siswa/${id}`);
      fetchData();
    }
  };

  return (
    <div>
      <h1>Data Siswa</h1>
      {isAdmin && (
        <form onSubmit={handleSubmit} className="card form-grid">
          <input placeholder="NISN" value={form.nisn} onChange={(e) => setForm({ ...form, nisn: e.target.value })} required />
          <input placeholder="Nama Siswa" value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} required />
          <select value={form.jenis_kelamin} onChange={(e) => setForm({ ...form, jenis_kelamin: e.target.value })}>
            <option value="Laki-laki">Laki-laki</option>
            <option value="Perempuan">Perempuan</option>
          </select>
          <input type="date" value={form.tanggal_lahir} onChange={(e) => setForm({ ...form, tanggal_lahir: e.target.value })} />
          <input placeholder="Nama Orang Tua" value={form.nama_ortu} onChange={(e) => setForm({ ...form, nama_ortu: e.target.value })} />
          <select value={form.kelas_id} onChange={(e) => setForm({ ...form, kelas_id: e.target.value })}>
            <option value="">-- Pilih Kelas --</option>
            {kelasList.map((k) => <option key={k.id} value={k.id}>{k.nama_kelas}</option>)}
          </select>
          <input placeholder="Alamat" value={form.alamat} onChange={(e) => setForm({ ...form, alamat: e.target.value })} />
          <div className="form-actions">
            <button type="submit" className="btn-primary">{editId ? 'Update' : 'Tambah'} Siswa</button>
            {editId && <button type="button" className="btn-secondary" onClick={() => { setEditId(null); setForm(initialForm); }}>Batal</button>}
          </div>
        </form>
      )}
      <div className="card table-responsive">
        <table>
          <thead>
            <tr>
              <th>NISN</th><th>Nama</th><th>L/P</th><th>Kelas</th><th>Orang Tua</th><th>Alamat</th>
              {isAdmin && <th>Aksi</th>}
            </tr>
          </thead>
          <tbody>
            {data.map((s) => (
              <tr key={s.id}>
                <td>{s.nisn}</td><td>{s.nama}</td><td>{s.jenis_kelamin}</td>
                <td>{s.nama_kelas || '-'}</td><td>{s.nama_ortu}</td><td>{s.alamat}</td>
                {isAdmin && (
                  <td>
                    <button onClick={() => handleEdit(s)} className="btn-warning btn-sm">Edit</button>{' '}
                    <button onClick={() => handleDelete(s.id)} className="btn-danger btn-sm">Hapus</button>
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